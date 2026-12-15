#!/usr/bin/env python3
"""Generate dedicated profile pages for every model in assets/data/model-details.json."""
import html
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA_PATH = ROOT / 'assets/data/model-details.json'
OUTPUT_ROOT = ROOT / 'models'
SITEMAP_PATH = ROOT / 'sitemap.xml'
VERSION = 'hardbench-20261215v1'

COLORS = {
    'logo-openai.png': ('#10a37f', '16,163,127'),
    'logo-claude.png': ('#d97757', '217,119,87'),
    'logo-google.png': ('#4285f4', '66,133,244'),
    'logo-minimax.svg': ('#e11d48', '225,29,72'),
    'logo-deepseek.png': ('#4d6bfe', '77,107,254'),
    'logo-glm.png': ('#5b5bd6', '91,91,214'),
    'logo-kimi.jpeg': ('#2b7de9', '43,125,233'),
    'logo-qwen.png': ('#8b5cf6', '139,92,246'),
    'logo-tencent.png': ('#0ea5e9', '14,165,233'),
    'logo-stepfun.png': ('#ec4899', '236,72,153'),
    'logo-mimo.png': ('#f97316', '249,115,22'),
    'logo-longcat.png': ('#22c55e', '34,197,94'),
}
RADAR_LABELS = ['Core', 'Physics', 'Interaction', 'Render', 'Audio']


def esc(value):
    return html.escape(str(value), quote=True)


def bi(en, zh):
    return f'<span data-en="{esc(en)}" data-zh="{esc(zh)}">{esc(en)}</span>'


def logo_path(logo):
    return '../../' + logo[2:] if logo.startswith('./') else logo


def radar_svg(caps):
    cx, cy, radius = 200, 188, 126
    scores = [cap['score'] for cap in caps[:5]]
    angles = [math.radians(-90 + i * 72) for i in range(5)]

    def point(index, value):
        r = radius * max(3.0, min(100.0, value)) / 100
        return cx + r * math.cos(angles[index]), cy + r * math.sin(angles[index])

    grids = []
    for fraction in (0.2, 0.4, 0.6, 0.8, 1.0):
        pts = []
        for angle in angles:
            pts.append(f'{cx + radius * fraction * math.cos(angle):.1f},'
                       f'{cy + radius * fraction * math.sin(angle):.1f}')
        grids.append(f'<polygon class="md-radar-grid" points="{" ".join(pts)}" />')
    axes = ''.join(
        f'<line class="md-radar-axis" x1="{cx}" y1="{cy}" '
        f'x2="{cx + radius * math.cos(angle):.1f}" '
        f'y2="{cy + radius * math.sin(angle):.1f}" />'
        for angle in angles
    )
    poly_points = []
    dots = []
    labels = []
    for index, score in enumerate(scores):
        x, y = point(index, score)
        poly_points.append(f'{x:.1f},{y:.1f}')
        dots.append(f'<circle class="md-radar-dot" cx="{x:.1f}" cy="{y:.1f}" r="4.2" />')
        label_r = radius + 34
        lx = cx + label_r * math.cos(angles[index])
        ly = cy + label_r * math.sin(angles[index])
        anchor = 'middle'
        if lx < cx - 20:
            anchor = 'end'
        elif lx > cx + 20:
            anchor = 'start'
        dy = '-2' if ly < cy else '12'
        labels.append(
            f'<text x="{lx:.1f}" y="{ly:.1f}" dy="{dy}" text-anchor="{anchor}">'
            f'{RADAR_LABELS[index]}</text>'
        )
    return f'''
      <svg class="md-radar" viewBox="0 0 400 376" role="img" aria-label="Five capability dimensions radar chart">
        {''.join(grids)}
        {axes}
        <polygon class="md-radar-poly" points="{' '.join(poly_points)}" />
        {''.join(dots)}
        {''.join(labels)}
      </svg>'''


def render_page(model_id, item, ordered):
    rank = item['rank']
    score = float(item['overall'])
    tasks = int(item.get('coverage') or 65)
    logo = logo_path(item['logo'])
    logo_name = item['logo'].split('/')[-1]
    accent, accent_rgb = COLORS.get(logo_name, ('#d97757', '217,119,87'))
    index = next(i for i, (key, _) in enumerate(ordered) if key == model_id)
    prev_id, prev_item = ordered[(index - 1) % len(ordered)]
    next_id, next_item = ordered[(index + 1) % len(ordered)]

    s1 = item.get('s1') or {'rank': 0, 'score': 0}
    s2 = item.get('s2') or {'rank': 0, 'score': 0}
    delta = int(s1['rank']) - int(s2['rank'])
    delta_text = f'{delta:+d}'

    caps_html = []
    for cap in item['caps']:
        audio_class = ' is-audio' if 'Audio' in cap['en'] else ''
        caps_html.append(f'''
          <article class="md-cap-card{audio_class}">
            <div class="md-cap-head">
              <h3>{bi(cap['en'], cap['zh'])}</h3>
              <span class="md-rank-chip">#{cap['rank']}</span>
            </div>
            <div class="md-cap-score">{float(cap['score']):.1f}<small>%</small></div>
            <div class="md-bar" style="--value:{float(cap['score']):.1f}"><span></span></div>
          </article>''')

    evals_html = []
    for bucket in item['evals']:
        evals_html.append(f'''
          <article class="md-eval-card">
            <h3>{bi(bucket['en'], bucket['zh'])}</h3>
            <div class="md-eval-score">
              <strong>{float(bucket['score']):.1f}%</strong>
              <span class="md-rank-chip">#{bucket['rank']}</span>
            </div>
            <div class="md-bar" style="--value:{float(bucket['score']):.1f}"><span></span></div>
          </article>''')

    genres = item.get('genres') or []
    numeric_scores = [float(g['score']) for g in genres]
    best_score = max(numeric_scores) if numeric_scores else 0
    worst_score = min(numeric_scores) if numeric_scores else 0
    genres_html = []
    for genre in genres:
        value = float(genre['score'])
        state = ''
        if value == best_score:
            state = ' is-best'
        elif value == worst_score:
            state = ' is-weak'
        genres_html.append(f'''
          <article class="md-genre-card{state}">
            <div class="md-genre-copy">
              <h3>{bi(genre['en'], genre['zh'])}</h3>
              <span class="md-genre-rank">#{genre['rank']} / 27</span>
            </div>
            <div class="md-genre-ring" style="--score:{value:.1f}"><strong>{value:.1f}</strong></div>
          </article>''')

    vis = item.get('vis') or {'hidden': 0, 'hiddenRk': 0, 'pub': 0, 'pubRk': 0}
    coverage_pill = ''
    if item.get('coverage'):
        coverage_pill = f'<span class="md-pill is-coverage">{tasks}/65 tasks</span>'

    lead_en = (f"{item['name']} ranks #{rank} overall on HardBench-Core v3.1 with an IRT-DW2 score of "
               f"{score:.1f}% across {tasks}/65 evaluated tasks. Explore its dual-track verification, "
               f"five capability dimensions, and nine-genre performance fingerprint.")
    lead_zh = (f"{item['name']} 在 HardBench-Core v3.1 总榜位列第 {rank} 名，IRT-DW2 总分 {score:.1f}%，"
               f"覆盖 {tasks}/65 道题。查看其双轨核验、五大能力维度与九大品类表现。")
    delta_en = f'Runtime vs source rank gap: {delta_text} positions'
    delta_zh = f'运行时轨相对源码轨名次差：{delta_text} 位'

    title = f"{item['name']} · HardBench-Core v3.1 · 3DGameAgentBench"
    description = f"{item['name']} ranks #{rank} with {score:.1f}% on HardBench-Core v3.1."

    return f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#faf9f5" />
    <script src="../../assets/js/theme.js?v={VERSION}"></script>
    <link rel="icon" href="../../assets/brand/favicon.svg" type="image/svg+xml" />
    <link rel="stylesheet" href="../../styles.css" />
    <link rel="stylesheet" href="../../assets/css/theme.css" />
    <link rel="stylesheet" href="../../assets/css/editorial.css" />
    <link rel="stylesheet" href="../../assets/css/site-shell.css" />
    <link rel="stylesheet" href="../../assets/css/leaderboard.css" />
    <link rel="stylesheet" href="../../assets/css/model-detail.css?v={VERSION}" />
    <title>{esc(title)}</title>
    <meta name="description" content="{esc(description)}" />
    <link rel="canonical" href="https://3dgameagentbench.github.io/models/{model_id}/" />
    <meta property="og:type" content="profile" />
    <meta property="og:site_name" content="3DGameAgentBench" />
    <meta property="og:title" content="{esc(title)}" />
    <meta property="og:description" content="{esc(description)}" />
    <meta property="og:url" content="https://3dgameagentbench.github.io/models/{model_id}/" />
    <script type="module" src="../../assets/js/i18n.js?v={VERSION}"></script>
    <script type="module" src="../../assets/js/site.js?v={VERSION}"></script>
  </head>
  <body class="model-detail-page" style="--mc:{accent};--mc-rgb:{accent_rgb}">
    <svg width="0" height="0" aria-hidden="true" style="position:absolute">
      <symbol id="i-menu" viewBox="0 0 24 24"><path d="M4 8h16M4 16h16" /></symbol>
      <symbol id="i-close" viewBox="0 0 24 24"><path d="m6 6 12 12M6 18 18 6" /></symbol>
    </svg>
    <a href="#main" class="skip-link">Skip to content</a>
    <header class="site-header">
      <div class="header-inner wrap">
        <a class="brand" href="../../" aria-label="3DGameAgentBench home">
          <span class="brand-mark-zoom" data-logo-zoom><svg class="brand-mark" viewBox="0 0 288 288" fill="none" aria-hidden="true">
            <rect x="62" y="62" width="164" height="164" transform="rotate(45 144 144)" stroke="currentColor" stroke-width="9"/>
            <rect x="112" y="124" width="16" height="40" fill="currentColor"/>
            <rect x="136" y="108" width="16" height="72" fill="#D97757"/>
            <rect x="160" y="92" width="16" height="104" fill="currentColor"/>
          </svg></span><span>3DGameAgent<span class="brand-accent">Bench</span></span>
        </a>
        <nav id="navigation" aria-label="Main navigation">
          <a href="../../" data-i18n="nav.home">Home</a>
          <a href="../../#leaderboard">{bi('Leaderboard', '排行榜')}</a>
          <a href="../../team.html" data-i18n="nav.team">Team</a>
        </nav>
        <div class="header-actions">
          <button class="theme-toggle" id="theme-toggle" data-theme-toggle type="button" aria-label="Switch color mode" hidden></button>
          <button class="lang-toggle" id="lang-toggle" data-lang-toggle type="button" aria-label="Switch language" aria-pressed="false">中文</button>
          <button class="icon-button menu-toggle" id="menu-toggle" type="button" aria-label="Open navigation" aria-expanded="false" aria-controls="navigation"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-menu" /></svg></button>
        </div>
      </div>
      <div class="reading-progress" aria-hidden="true"></div>
    </header>

    <main id="main" class="md-main">
      <section class="md-hero">
        <div class="md-back-row">
          <a class="md-back-link" href="../../#leaderboard"><span aria-hidden="true">←</span>{bi('Back to leaderboard', '返回排行榜')}</a>
          <span class="md-snapshot">HardBench-Core v3.1 · snapshot 2026-12-14</span>
        </div>
        <div class="md-hero-grid">
          <div class="md-hero-copy">
            <div class="md-rank-line">
              <span class="md-rank">#{rank:02d}</span>
              <span class="md-rank-of">{bi('of 25 ranked models', '共 25 个上榜模型')}</span>
            </div>
            <div class="md-company">{esc(item['agent'])}</div>
            <h1>{esc(item['name'])}</h1>
            <div class="md-meta-row">
              <span class="md-pill">{esc(item['agent'])}</span>
              {coverage_pill}
              <span class="md-pill">IRT-DW2 · v3.1</span>
            </div>
            <p class="md-lead">{bi(lead_en, lead_zh)}</p>
          </div>
          <div class="md-score-visual">
            <div class="md-gauge" style="--score:{score:.1f}">
              <div class="md-gauge-inner">
                <strong>{score:.1f}<small>%</small></strong>
                <span>Overall · IRT-DW2</span>
              </div>
            </div>
          </div>
          <div class="md-radar-wrap">
            {radar_svg(item['caps'])}
          </div>
        </div>
        <div class="md-hero-stats">
          <div class="md-stat">
            <div class="md-stat-label">Raw DW2</div>
            <div class="md-stat-val">{float(item['raw']):.1f}%</div>
            <div class="md-stat-sub">{bi('Uncalibrated DW2 score', '未校准 DW2 分数')}</div>
          </div>
          <div class="md-stat">
            <div class="md-stat-label">Ability θ</div>
            <div class="md-stat-val">θ {esc(item['theta'])}</div>
            <div class="md-stat-sub">{bi('Frozen 1PL Rasch IRT', '冻结 1PL Rasch IRT')}</div>
          </div>
          <div class="md-stat">
            <div class="md-stat-label">{bi('Decision rate', '决出率')}</div>
            <div class="md-stat-val">{float(item['decPct']):.1f}%</div>
            <div class="md-stat-sub">{item['pass']} pass · {item['fail']} fail · {item['unk']} unknown</div>
          </div>
          <div class="md-stat">
            <div class="md-stat-label">95% Bootstrap CI</div>
            <div class="md-stat-val" style="font-size:1.03rem;line-height:1.4">{esc(item['ci'])}</div>
            <div class="md-stat-sub">{bi('400 resamples over 65 tasks', '65 题整群 Bootstrap B=400')}</div>
          </div>
        </div>
      </section>

      <section class="md-section">
        <div class="md-section-head">
          <div>
            <span class="md-kicker">01 · {bi('Dual-track verification', '双轨核验')}</span>
            <h2>{bi('Runtime vs Source Unlock', '运行时轨 vs 源码解锁轨')}</h2>
          </div>
          <p class="md-section-note">{bi('Headless Chromium behavior checks and full-source rule verification are independently calibrated against the frozen HardBench-Core v3.1 rubric.', '无头 Chromium 真实运行核验与全源码规则核验，均独立锚定 HardBench-Core v3.1 冻结评分体系。')}</p>
        </div>
        <div class="md-dual-grid">
          <article class="md-track-card">
            <div class="md-track-top">
              <div>
                <div class="md-track-label">Stage-1 · Runtime</div>
                <div class="md-track-name">{bi('Chromium live interaction', 'Chromium 运行时交互')}</div>
              </div>
              <div style="text-align:right">
                <div class="md-track-score">{float(s1['score']):.1f}<small>%</small></div>
                <span class="md-rank-chip">#{int(s1['rank'])} / 27</span>
              </div>
            </div>
            <div class="md-bar" style="--value:{float(s1['score']):.1f}"><span></span></div>
          </article>
          <article class="md-track-card is-source">
            <div class="md-track-top">
              <div>
                <div class="md-track-label">Stage-2 · Source + static evidence</div>
                <div class="md-track-name">{bi('Full-source rule verification', '源码与静态证据解锁')}</div>
              </div>
              <div style="text-align:right">
                <div class="md-track-score">{float(s2['score']):.1f}<small>%</small></div>
                <span class="md-rank-chip">#{int(s2['rank'])} / 27</span>
              </div>
            </div>
            <div class="md-bar" style="--value:{float(s2['score']):.1f}"><span></span></div>
          </article>
        </div>
        <div class="md-track-delta"><span data-en="{esc(delta_en)}" data-zh="{esc(delta_zh)}">{esc(delta_en.replace('<strong>', '').replace('</strong>', ''))}</span></div>
      </section>

      <section class="md-section">
        <div class="md-section-head">
          <div>
            <span class="md-kicker">02 · {bi('Capability DNA', '能力图谱')}</span>
            <h2>{bi('Five Independent Dimensions', '五大独立能力维度')}</h2>
          </div>
          <p class="md-section-note">{bi('Each dimension solves its own 1D Dim-IRT against the frozen item bank, isolating strengths that a single headline score can hide.', '每个维度基于冻结题库独立求解 1D Dim-IRT，揭示单一总分背后隐藏的能力强弱项。')}</p>
        </div>
        <div class="md-cap-grid">{''.join(caps_html)}
        </div>
      </section>

      <section class="md-section">
        <div class="md-section-head">
          <div>
            <span class="md-kicker">03 · {bi('Evaluation buckets', '评估分桶')}</span>
            <h2>{bi('Task Surface & Generalization', '任务面与泛化能力')}</h2>
          </div>
          <p class="md-section-note">{bi('Shared-task evaluation buckets compare visual/multimodal work, pure state logic, 3D geometry, and Hidden vs Public split.', '同题评估分桶对比视觉/多模态、纯状态逻辑、3D 几何，以及 Hidden 与 Public 泛化表现。')}</p>
        </div>
        <div class="md-bucket-grid">{''.join(evals_html)}
        </div>
        <div class="md-split-panel">
          <article class="md-split-card">
            <span class="md-kicker">Hidden H* · N=333</span>
            <div class="md-eval-score">
              <strong>{float(vis['hidden']):.1f}%</strong>
              <span class="md-rank-chip">#{int(vis['hiddenRk'])} / 27</span>
            </div>
            <div class="md-bar" style="--value:{float(vis['hidden']):.1f}"><span></span></div>
          </article>
          <article class="md-split-card is-public">
            <span class="md-kicker">Public C* · N=247</span>
            <div class="md-eval-score">
              <strong>{float(vis['pub']):.1f}%</strong>
              <span class="md-rank-chip">#{int(vis['pubRk'])} / 27</span>
            </div>
            <div class="md-bar" style="--value:{float(vis['pub']):.1f}"><span></span></div>
          </article>
        </div>
      </section>

      <section class="md-section">
        <div class="md-section-head">
          <div>
            <span class="md-kicker">04 · {bi('Genre fingerprint', '品类指纹')}</span>
            <h2>{bi('Nine Official Game Genres', '九大官方游戏品类')}</h2>
          </div>
          <p class="md-section-note">{bi('Category-specific Dim-IRT scores reveal where this model excels and where it struggles across the 65-task game benchmark.', '按品类独立 Dim-IRT 评分，直观展示模型在 65 题游戏基准中的优势品类与短板品类。')}</p>
        </div>
        <div class="md-genre-grid">{''.join(genres_html)}
        </div>
      </section>

      <nav class="md-pager" aria-label="Adjacent models">
        <a href="../{prev_id}/">
          <span><small>{bi('Previous model', '上一名模型')}</small><strong>{esc(prev_item['name'])}</strong></span>
          <span class="md-pager-score">{float(prev_item['overall']):.1f}</span>
        </a>
        <a class="is-next" href="../{next_id}/">
          <span><small>{bi('Next model', '下一名模型')}</small><strong>{esc(next_item['name'])}</strong></span>
          <span class="md-pager-score">{float(next_item['overall']):.1f}</span>
        </a>
      </nav>
    </main>

    <footer class="site-footer wrap">
      <a class="brand" href="../../">
        <span class="brand-mark-zoom" data-logo-zoom><svg class="brand-mark" viewBox="0 0 288 288" fill="none" aria-hidden="true">
          <rect x="62" y="62" width="164" height="164" transform="rotate(45 144 144)" stroke="currentColor" stroke-width="9"/>
          <rect x="112" y="124" width="16" height="40" fill="currentColor"/>
          <rect x="136" y="108" width="16" height="72" fill="#D97757"/>
          <rect x="160" y="92" width="16" height="104" fill="currentColor"/>
        </svg></span><span>3DGameAgent<span class="brand-accent">Bench</span></span>
      </a>
      <p>HardBench-Core v3.1 · 27-model archive · 2026-12-14</p>
      <div><a href="mailto:xyh920691910@outlook.com" data-i18n="footer.contact">Contact</a><span class="mono">© 2026</span></div>
    </footer>
    <script src="../../assets/js/model-detail-page.js?v={VERSION}"></script>
  </body>
</html>
'''


def main():
    details = json.loads(DATA_PATH.read_text(encoding='utf-8'))
    ordered = sorted(details.items(), key=lambda pair: pair[1]['rank'])
    OUTPUT_ROOT.mkdir(exist_ok=True)
    for model_id, item in ordered:
        target = OUTPUT_ROOT / model_id / 'index.html'
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(render_page(model_id, item, ordered), encoding='utf-8')
    urls = [
        'https://3dgameagentbench.github.io/',
        'https://3dgameagentbench.github.io/team.html',
    ] + [f'https://3dgameagentbench.github.io/models/{model_id}/' for model_id, _ in ordered]
    sitemap = ['<?xml version="1.0" encoding="UTF-8"?>',
               '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    sitemap.extend(f'  <url><loc>{url}</loc></url>' for url in urls)
    sitemap.append('</urlset>')
    SITEMAP_PATH.write_text('\n'.join(sitemap) + '\n', encoding='utf-8')
    print('generated model pages:', len(ordered))
    print('first:', ordered[0][0], 'last:', ordered[-1][0])


if __name__ == '__main__':
    main()
