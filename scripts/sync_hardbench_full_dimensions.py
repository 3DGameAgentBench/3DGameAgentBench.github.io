#!/usr/bin/env python3
"""Fill all capability dimensions and model details from the 2026-12-14 HardBench 27-model report."""
import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
INDEX_PATH = ROOT / 'preview.html'
DETAILS_PATH = ROOT / 'assets/data/model-details.json'
DOC_TO_SITE = {'MiniMax-M4': 'minimaxm4'}

GENRE_DEFS = [
    ('Action Adventure', '动作冒险'),
    ('Sports', '体育竞技'),
    ('Shooter & Combat', '射击战斗'),
    ('Exploration & Survival', '探索生存'),
    ('Strategy & Command', '策略指挥'),
    ('Racing & Driving', '竞速驾驶'),
    ('Simulation & Tycoon', '模拟经营'),
    ('Puzzle †', '益智解谜 †'),
    ('Casual & Rhythm †', '休闲与节奏 †'),
]


def plain(text):
    return re.sub(r'[*`]', '', text).strip()


def model_id(cell):
    match = re.search(r'`([^`]+)`', cell)
    return plain(match.group(1)) if match else plain(cell)


def read_table(lines, header_contains):
    start = next(i for i, line in enumerate(lines) if header_contains in line)
    rows = []
    for line in lines[start + 2:]:
        if not line.strip().startswith('|'):
            break
        cells = [cell.strip() for cell in line.strip().strip('|').split('|')]
        rows.append(cells)
    return rows


def pct(text):
    match = re.search(r'([0-9]+(?:\.[0-9]+)?)%', text)
    return float(match.group(1)) if match else None


def ranked_item(text):
    score = pct(text)
    rank_match = re.search(r'#([0-9]+)', text)
    rank = int(rank_match.group(1)) if rank_match else None
    return score, rank


def competition_ranks(scores):
    return {key: 1 + sum(other > value for other in scores.values() if other is not None)
            for key, value in scores.items() if value is not None}


def existing_identities():
    details = json.loads(DETAILS_PATH.read_text(encoding='utf-8'))
    return {
        key: {'name': value['name'], 'agent': value['agent'],
              'logo': value['logo'], 'rank': value['rank']}
        for key, value in details.items()
    }


def parse_document(path):
    lines = path.read_text(encoding='utf-8').splitlines()
    main = {}
    for cells in read_table(lines, '| 排名 | 统计梯队 | 模型 | 口径 | 覆盖题数 |'):
        mid = model_id(cells[2])
        tasks = int(cells[4].split('/')[0])
        pass_n, fail_n, unk_n = (int(part.strip()) for part in cells[5].split('/'))
        main[mid] = {
            'overall': float(plain(cells[8]).replace('%', '')),
            'raw': float(plain(cells[9]).replace('%', '')),
            'theta': plain(cells[10]),
            'ci': plain(cells[11]),
            'tasks': tasks, 'pass': pass_n, 'fail': fail_n, 'unk': unk_n,
            'decPct': float(plain(cells[6]).replace('%', '')),
        }

    stage = {}
    for cells in read_table(lines, '| 总榜排名 | 模型 | 口径 | 覆盖题数 | **IRT-DW2** |'):
        mid = model_id(cells[1])
        entry = {}
        for key, cell in (('s1', cells[5]), ('s2', cells[6])):
            score = pct(cell)
            rank_match = re.search(r'#([0-9]+)', cell)
            entry[key] = {'rank': int(rank_match.group(1)), 'score': score} if score is not None else None
        stage[mid] = entry

    caps = {}
    audio_scores = {}
    for cells in read_table(lines, '| 排名 | 模型 | 口径 | **总榜 IRT-DW2** | **核心机制与状态机规则**'):
        mid = model_id(cells[1])
        core, core_rank = ranked_item(cells[4])
        physics, physics_rank = ranked_item(cells[5])
        interaction, interaction_rank = ranked_item(cells[6])
        render, render_rank = ranked_item(cells[7])
        audio = pct(cells[8])
        audio_scores[mid] = audio
        caps[mid] = [
            ('Core Mechanics', '核心机制与状态机', core, core_rank),
            ('Physics & Timing', '物理、碰撞与时序', physics, physics_rank),
            ('Interaction', '操作与交互响应', interaction, interaction_rank),
            ('Rendering & UI', '画面渲染与UI/HUD', render, render_rank),
        ]
    audio_rank = competition_ranks(audio_scores)
    for mid, entries in caps.items():
        entries.append(('Audio (Tier-C)', '音频表现 †', audio_scores[mid], audio_rank[mid]))

    genre_scores = {}
    genre_rows = {}
    for header in (
        '| 排名 | 模型 | 口径 | **总榜 IRT-DW2** | **动作冒险**',
        '| 排名 | 模型 | 口径 | **总榜 IRT-DW2** | **竞速驾驶',
    ):
        for cells in read_table(lines, header):
            mid = model_id(cells[1])
            genre_rows.setdefault(mid, []).extend(pct(cell) for cell in cells[4:9])
    for col in range(9):
        genre_scores[col] = {mid: values[col] for mid, values in genre_rows.items()}
    genre_ranks = [competition_ranks(genre_scores[col]) for col in range(9)]

    evals = {}
    vis = {}
    geo_scores = {}
    for cells in read_table(lines, '| 排名 | 模型 | 口径 | 覆盖题数 | **总榜 v3.1** | **视觉/多模态**'):
        mid = model_id(cells[1])
        visual, visual_rank = ranked_item(cells[5])
        state, state_rank = ranked_item(cells[6])
        geo = pct(cells[8])
        hidden, hidden_rank = ranked_item(cells[9])
        pub, pub_rank = ranked_item(cells[10])
        geo_scores[mid] = geo
        evals[mid] = [(visual, visual_rank), (state, state_rank)]
        vis[mid] = {'hidden': hidden, 'hiddenRk': hidden_rank, 'pub': pub, 'pubRk': pub_rank}
    geo_rank = competition_ranks(geo_scores)
    for mid, entries in evals.items():
        entries.append((geo_scores[mid], geo_rank[mid]))
    return main, stage, caps, genre_rows, genre_ranks, evals, vis


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('markdown', type=Path)
    parser.add_argument('--dry-run', action='store_true')
    args = parser.parse_args()
    main_data, stage, caps, genre_rows, genre_ranks, eval_rows, vis = parse_document(args.markdown)
    identities = existing_identities()
    site_ids = list(identities)
    doc_ids = {site_id: next((doc_id for doc_id in main_data
                              if DOC_TO_SITE.get(doc_id, doc_id) == site_id), None)
               for site_id in site_ids}
    missing = [site_id for site_id, doc_id in doc_ids.items() if doc_id is None]
    if missing:
        raise RuntimeError(f'Missing models in document: {missing}')

    details = {}
    for site_id in site_ids:
        doc_id = doc_ids[site_id]
        info = main_data[doc_id]
        identity = identities[site_id]
        caps_list = [
            {'en': en, 'zh': zh, 'score': score, 'rank': rank}
            for en, zh, score, rank in caps[doc_id]
        ]
        evals_list = []
        eval_names = [
            ('Visual & Multimodal', '视觉/多模态整合'),
            ('Pure State Logic', '纯状态逻辑'),
            ('3D Geometry & Space', '3D几何与空间'),
        ]
        for (score, rank), (en, zh) in zip(eval_rows[doc_id], eval_names):
            evals_list.append({'en': en, 'zh': zh, 'score': score, 'rank': rank})
        genres_list = []
        for index, value in enumerate(genre_rows[doc_id]):
            if value is None:
                continue
            en, zh = GENRE_DEFS[index]
            genres_list.append({
                'en': en, 'zh': zh, 'score': value, 'rank': genre_ranks[index][doc_id],
            })
        item = {
            'name': identity['name'],
            'agent': identity['agent'],
            'logo': identity['logo'],
            'rank': identity['rank'],
            'overall': info['overall'],
            'raw': info['raw'],
            'ci': info['ci'],
            'theta': info['theta'],
            'pass': info['pass'], 'fail': info['fail'], 'unk': info['unk'],
            'decPct': info['decPct'],
        }
        if info['tasks'] < 65:
            item['coverage'] = info['tasks']
        item.update({
            's1': stage[doc_id]['s1'], 's2': stage[doc_id]['s2'],
            'vis': vis[doc_id], 'evals': evals_list,
            'caps': caps_list, 'genres': genres_list,
        })
        details[site_id] = item

    html = INDEX_PATH.read_text(encoding='utf-8')
    row_pattern = re.compile(r'<tr class="board-row[^"]*" data-model-id="([^"]+)"[\s\S]*?</tr>')
    updated_rows = 0
    for match in list(row_pattern.finditer(html)):
        site_id = match.group(1)
        if site_id not in details:
            continue
        row = match.group(0)
        doc_id = doc_ids[site_id]
        cap_map = {en: score for en, zh, score, rank in caps[doc_id][:4]}
        for attr, key in (('core', 'Core Mechanics'), ('physics', 'Physics & Timing'),
                          ('interaction', 'Interaction'), ('render', 'Rendering & UI')):
            row = re.sub(rf'data-{attr}="[^"]*"', f'data-{attr}="{cap_map[key]:.1f}"', row)
        overall_match = re.search(r'<td class="board-overall">.*?</td>', row, re.S)
        if not overall_match:
            raise RuntimeError(f'No overall cell for {site_id}')
        prefix = row[:overall_match.end()]
        suffix = row[overall_match.end():]
        tds = re.findall(r'<td[^>]*>.*?</td>', suffix, re.S)
        if len(tds) != 4:
            raise RuntimeError(f'Expected 4 capability cells for {site_id}, got {len(tds)}')
        values = [cap_map['Core Mechanics'], cap_map['Physics & Timing'],
                  cap_map['Interaction'], cap_map['Rendering & UI']]
        idx = 0
        for old_td, value in zip(tds, values):
            new_td = f'<td>{value:.1f}</td>'
            suffix = suffix.replace(old_td, new_td, 1)
            idx += 1
        row = prefix + suffix
        html = html.replace(match.group(0), row, 1)
        updated_rows += 1
    if updated_rows != 25:
        raise RuntimeError(f'Expected 25 table rows, updated {updated_rows}')
    body = html.split('<tbody>', 1)[1].split('</tbody>', 1)[0]
    assert 'class="board-na"' not in body
    assert '—' not in body

    print('updated rows:', updated_rows)
    print('detail objects:', len(details))
    print('models with all four dims:', sum(1 for d in doc_ids.values()
                                            if all(c[2] is not None for c in caps[d][:4])))
    sample = details['minimaxm4']
    print('sample MiniMax-M4:', sample['caps'][:4])
    if not args.dry_run:
        INDEX_PATH.write_text(html, encoding='utf-8')
        DETAILS_PATH.write_text(json.dumps(details, ensure_ascii=False, indent=2) + '\n',
                                encoding='utf-8')
        print('updated:', INDEX_PATH)
        print('updated:', DETAILS_PATH)
    else:
        print('dry run; no files written')


if __name__ == '__main__':
    main()
