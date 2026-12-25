"""Create 1.0 profiles without loading any scores or IDs from the Preview archive."""
import json
from pathlib import Path
from string import Template
from generate_model_pages import COLORS, bi, esc, radar_svg

ROOT = Path(__file__).resolve().parents[1]
TEMPLATE = Template(Path(__file__).with_name('release-profile.html').read_text())
SUBSYSTEMS = {
    'core': ('Core mechanics', '核心机制'), 'physics': ('Physics & timing', '物理与时序'),
    'controls': ('Controls & input', '操作与输入'), 'rendering': ('3D rendering', '3D 渲染'),
    'ui': ('2D UI & HUD', '2D 界面与 HUD'),
}
GROUPS = {
    'visual': ('Visual & multimodal', '视觉与多模态'), 'logic': ('State logic', '状态逻辑'),
    'geometry': ('3D geometry', '3D 几何'), 'audio': ('Audio', '音频'),
    'public': ('Public', '公开'), 'hidden': ('Hidden', '隐藏'),
}
GENRES = {'Action Adventure': '动作冒险', 'Sports': '体育竞技', 'Shooter & Combat': '射击战斗',
          'Exploration & Survival': '探索生存', 'Strategy & Command': '策略指挥',
          'Racing & Driving': '竞速驾驶', 'Simulation & Tycoon': '模拟经营',
          'Puzzle': '益智解谜', 'Casual & Rhythm': '休闲与节奏'}


def section(number, metric, title, note, cards):
    return f"""
      <section class="md-section">
        <div class="md-section-head">
          <div><span class="md-kicker">{number:02} · {metric}</span><h2>{title}</h2></div>
          <p class="md-section-note">{note}</p>
        </div>
        {cards}
      </section>"""


def bar(value):
    return f'<div class="md-bar" style="--value:{value:.2f}"><span></span></div>'


def stat(label, value, note):
    return f"""<div class="md-stat">
            <div class="md-stat-label">{label}</div>
            <div class="md-stat-val">{value}</div>
            <div class="md-stat-sub">{note}</div>
          </div>"""


def grid(kind, cards):
    return f'<div class="md-{kind}-grid">\n          ' + '\n          '.join(cards) + '\n        </div>'


def profile(models, details, i):
    m = models[i]
    name = m['model']
    scores, subs, d = m['scores'], m['subsystemAtomPass'], details[name]
    counts = d['decisions']
    assert sum(counts.values()) == 1071
    assert sum(g['games'] for g in d['genres'].values()) == 65
    assert sum(d['atomGroups'][k]['n'] for k in ('public','hidden')) == 1071
    assert sum(d['atomGroups'][k]['n'] for k in ('visual','logic','geometry','audio')) == 1071
    logo, = (ROOT/'assets/models').glob('logo-' + m['vendor'] + '.*')
    color, rgb = COLORS[logo.name]

    def rank(measure):
        value = measure(m)
        return 1 + sum(measure(row) > value for row in models)

    def chip(place):
        return f'<span class="md-rank-chip">#{place}</span>'

    module = bi('Module Score', '模块得分')
    atom = bi('Atom Pass', '原子通过率')
    p, f, u = counts['pass'], counts['fail'], counts['unresolved']
    lo, hi = d['interval']
    stats = [
        stat(atom, f'{scores["atom"]:.2f}%', bi('1,071 tests', '1,071 项测试')),
        stat(bi('Game Pass', '整题通过率'), f'{scores["game"]:.2f}%', bi('65 delivered games', '65 款交付游戏')),
        stat(bi('Decision rate', '已决率'), f'{100*(p+f)/1071:.2f}%',
             bi(f'{p} pass · {f} fail · {u} unresolved', f'{p} 通过 · {f} 失败 · {u} 未决')),
        stat(bi('95% score interval', '95% 得分区间'), f'{lo:.2f}–{hi:.2f}%',
             bi('1,000 game-level bootstrap samples', '按游戏重采样 1,000 次')),
    ]
    radar = radar_svg([{'score': subs[k]} for k in SUBSYSTEMS], ['Core','Phys','Ctrl','3D','2D'])
    score = scores['overall']
    main = f"""<main id="main" class="md-main">
      <section class="md-hero">
        <div class="md-back-row">
          <a class="md-back-link" href="../../#leaderboard">← {bi('Back to leaderboard', '返回排行榜')}</a>
          <span class="md-snapshot">3DGameAgentBench · 1.0</span>
        </div>
        <div class="md-hero-grid">
          <div class="md-hero-copy">
            <div class="md-rank-line"><span class="md-rank">#{i+1:02}</span>
              <span class="md-rank-of">{bi('of 25 models','共 25 个模型')}</span>
            </div>
            <div class="md-company"><img src="../../assets/models/{logo.name}" alt="" width="24" height="24" />{esc(m['harness'])}</div>
            <h1>{esc(name)}</h1>
            <div class="md-meta-row">
              <span class="md-pill">{bi('443 modules', '443 个模块')}</span>
              <span class="md-pill">1PL-IRT · θ {d['theta']:+.3f}</span>
            </div>
          </div>
          <div class="md-score-visual">
            <div class="md-gauge" style="--score:{score:.2f}">
              <div class="md-gauge-inner"><strong>{score:.2f}<small>%</small></strong>
                {bi('Overall Module','综合模块得分')}</div>
            </div>
          </div>
          <div class="md-radar-wrap">{radar}<a href="#subsystems">{bi('Atom Pass by subsystem','分系统原子通过率')} ↓</a></div>
        </div>
        <div class="md-hero-stats">{''.join(stats)}</div>
      </section>"""

    tracks = []
    for key, title, n, games in [('earlier',bi('Earlier-turn','早轮需求'),491,61),('final',bi('Final-turn','末轮需求'),580,65)]:
        val, rate = scores[key+'Module'], scores[key+'Atom']
        place = rank(lambda r: r['scores'][key+'Module'])
        tracks.append(f"""<article class="md-track-card">
            <div class="md-track-top">
              <div><div class="md-track-label">{title} · {bi(f'{n} tests', f'{n} 项测试')}</div>
              <div class="md-track-name">{bi(f'{games} games', f'{games} 款游戏')}</div></div>
              <div class="md-track-score">{val:.2f}<small>%</small> {chip(place)}</div>
            </div>
            {bar(val)}
            <div class="md-track-delta">{atom} <strong>{rate:.2f}%</strong></div>
          </article>""")
    main += section(1,module,bi('Which requirements passed at delivery?', '交付时满足了哪些需求？'),
                    bi('Both suites test the final build. Earlier tests cover requirements still in force. Each suite has its own fit and ranking.',
                       '两组测试都针对最终交付版本。早轮测试只检查仍然有效的需求。各组独立拟合并排名。'),grid('dual',tracks))
    caps = []
    for key, label in SUBSYSTEMS.items():
        val = subs[key]
        place = rank(lambda r: r['subsystemAtomPass'][key])
        caps.append(f"""<article class="md-cap-card">
            <div class="md-cap-head"><h3>{bi(*label)}</h3>{chip(place)}</div>
            <div class="md-cap-score">{val:.2f}<small>%</small></div>{bar(val)}
          </article>""")
    main += section(2,atom,bi('Five game subsystems','五类游戏子系统'),
                    bi('The paper estimates ability separately for each subsystem, holding test difficulty fixed. Ranks compare the 25 models in that column.',
                       '论文固定各项测试的难度，单独估计每个子系统的能力。名次按该项在 25 个模型中计算。'),
                    grid('cap',caps)).replace('<section ', '<section id="subsystems" ')

    genres = []
    for key, zh in GENRES.items():
        item = d['genres'][key]
        val, n = item['module'], item['games']
        mean = sum(row['genres'][key]['module'] for row in details.values()) / len(details)
        genres.append(f"""<article class="md-genre-card">
            <div class="md-genre-copy"><h3>{bi(key,zh)}</h3><p>{bi(f'{n} games', f'{n} 款游戏')}</p>
              <span class="md-genre-rank">{bi("Mean","均值")} {mean:.1f}%</span></div>
            <div class="md-genre-ring" style="--score:{val:.2f}"><strong>{val:.2f}%</strong></div>
          </article>""")
    main += section(3,module,bi('Nine game genres','九类游戏'),
                    bi('The ring shows this model’s average Module Score for the genre, using the overall fit. The reference mean covers all 25 models.',
                       '环形图为本模型在该品类下的模块平均得分，取自综合拟合。旁边的均值来自全部 25 个模型。'),grid('genre',genres))

    groups = []
    for key,label in GROUPS.items():
        item = d['atomGroups'][key]
        val = item['atom']
        place = rank(lambda r: details[r['model']]['atomGroups'][key]['atom'])
        groups.append(f"""<article class="md-eval-card"><h3>{bi(*label)} · {item['n']}</h3>
            <div class="md-eval-score"><strong>{val:.2f}%</strong>{chip(place)}</div>{bar(val)}</article>""")
    main += section(4,atom,bi('Test types and requirements','测试类型与需求来源'),
                    bi('The first four groups describe the evidence required. Public checks cover explicit requests and hidden checks cover implicit requirements. Agents never see the scoring tables.',
                       '前四项按所需证据分类。公开项对应用户明示的需求，隐藏项对应隐含需求。评分表始终不向被测智能体提供。'),
                    grid('bucket',groups[:4]) + grid('visibility',groups[4:]))
    judges = []
    for key, label in [('step5','Step-5'), ('terra','GPT-6.1-Terra'), ('deepseek','DeepSeek-V4.1-Flash')]:
        val = m['judgeModule'][key]
        place = rank(lambda r: r['judgeModule'][key])
        judges.append(f"""<article class="md-eval-card"><h3>{label}</h3>
            <div class="md-eval-score"><strong>{val:.2f}%</strong>{chip(place)}</div>{bar(val)}</article>""")
    main += section(5,module,bi('Individual judges','分裁判对照'),
                    bi('These scores use each judge’s initial verdicts. The leaderboard uses Step-5 verdicts after review of disagreements with GPT-6.1-Terra.',
                       '以下结果来自各裁判的初判。主榜采用 Step-5 的判决，并复核其与 GPT-6.1-Terra 的直接分歧。'),grid('judge',judges))
    main += '\n      <nav class="md-pager" aria-label="Adjacent models">'
    for offset,title in [(-1,bi('Previous model','上一个模型')), (1,bi('Next model','下一个模型'))]:
        other = models[(i+offset)%len(models)]
        cls = 'is-next' if offset==1 else 'is-prev'
        main += f"""
        <a class="{cls}" href="../{other['model'].lower()}/">
          <span><small>{title}</small><strong>{esc(other['model'])}</strong></span>
          <span class="md-pager-score">{other['scores']['overall']:.2f}</span>
        </a>"""
    main += '\n      </nav>\n    </main>'
    return TEMPLATE.substitute(name=esc(name),slug=name.lower(),accent=color,rgb=rgb,main=main,
                               description=esc(f'{name} ranks #{i+1} with an Overall Module Score of {score:.2f}% on 3DGameAgentBench 1.0.'))


def render_profiles(data, check):
    details = json.loads((ROOT/'assets/data/model-details-1.0.json').read_text())
    models = data['models']
    assert set(details) == {m['model'] for m in models}
    for index,m in enumerate(models):
        path = ROOT/'v1'/m['model'].lower()/'index.html'
        page = profile(models, details, index)
        if check:
            assert path.read_text() == page, f'Out of date: {path}'
        else:
            path.parent.mkdir(parents=True,exist_ok=True)
            path.write_text(page)
