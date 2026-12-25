// Bilingual copy for the site. English is the default; the toggle in the header
// switches every element carrying data-i18n and remembers the choice.
const COPY = {
  en: {
    "v.version": "Benchmark version",
    "v.tag": "65 3D games · 5–11 turns",
    "v.title1": "Evaluating Coding Agents",
    "v.title2": "under Changing Game Requirements",
    "v.lead": "Can an agent add features without breaking existing ones? We test the finished game against both new requests and earlier rules that still apply.",
    "v.paper": "Evaluation method",
    "v.figures": "Method",
    "v.tests": "Behavior tests",
    "v.requests": "User requests",
    "v.models": "Models evaluated",
    "v.intro": "Ranked by Overall Module Score (%). Select a column to sort or a model to see its results by subsystem.",
    "v.overall": "Overall",
    "v.earlier": "Earlier-turn",
    "v.final": "Final-turn",
    "v.module": "Module",
    "v.atom": "Atom",
    "v.game": "Game",
    "v.average": "Average",
    "v.suite": "Test suite",
    "v.how": "How to read the scores",
    "v.scoring": "All three suites test the delivered game. The earlier-turn suite covers requirements still in force from previous turns in 61 games. Final-turn tests cover the last request in all 65. We fit the overall score separately using all 1,071 tests.",
    "v.scoreDef": "Module Score averages the probability of passing every test in a module. Atom Pass averages individual tests. Game Pass gives a game zero credit for any observed failure. We use a 1PL-IRT model to estimate pass probabilities for unresolved tests.",
    "v.judge": "The main results use Step-5 verdicts after review of conflicting decisions with GPT-6.1-Terra. Bold marks the best result in each column and underlining marks the second best.",
    "v.download": "Download results",
    "v.caption": "1.0 results for 25 models on 65 games. All scores are percentages.",
    "v.metric.overall": "Overall · Module",
    "v.metric.atom": "Overall · Atom",
    "v.metric.game": "Overall · Game",
    "v.metric.earlierModule": "Earlier-turn · Module",
    "v.metric.earlierAtom": "Earlier-turn · Atom",
    "v.metric.finalModule": "Final-turn · Module",
    "v.metric.finalAtom": "Final-turn · Atom",
    "v.method": "Each turn leaves a playable build. Only the delivered game counts toward the leaderboard.",
    "v.zoom": "Full size",
    "v.example": "In Expedition Survival, a door requires five units of food. With only three, the player should see a refusal when they press E. The test then presses W to check that the door actually blocks the player.",
    "v.alt": "Testing a locked door across game versions in Expedition Survival",
    "nav.home": "Home",
    "nav.team": "Team",
    "hero.badge": "HardBench-Core v3.1 · 65 3D Games",
    "hero.subtitle.1": "Benchmarking Coding Agents on Iterative",
    "hero.subtitle.2": "Multi-Turn 3D Game Development",
    "hero.lead": "Agents build and repeatedly evolve playable Three.js 3D games across 5–11 rounds in one codebase — verified in real browsers and scored with anti-gaming IRT-DW2 calibration.",
    "hero.leaderboard": "View leaderboard",
    "hero.play": "Play in Arena",
    "hero.github": "GitHub",
    "hero.paper": "Paper",
    "hero.hud.drag": "Drag to orbit",
    "hero.hud.engine": "Three.js · Live 3D",
    "kpi.games": "Playable 3D games",
    "kpi.atoms": "Atomic scoring checks",
    "kpi.genres": "Official game genres",
    "kpi.systems": "Model evaluation results",
    "leaderboard.title": "Leaderboard",
    "leaderboard.intro": "Latest 25 visible models on HardBench-Core v3.1 across 65 3D games and 580 atomic scoring checks. Models below 65 evaluated tasks carry a coverage badge. Open any model for its dedicated profile page, or click headers to re-rank.",
    "leaderboard.schedule": "HardBench-Core v3.1 snapshot · 2026-12-14 · 25 models shown; per-row badges mark coverage below 65 tasks.",
    "board.rank": "Rank",
    "board.model": "Model",
    "board.overall": "Overall",
    "board.core": "Core mechanics",
    "board.physics": "Physics & timing",
    "board.interaction": "Interaction",
    "board.render": "Rendering & UI",
    "chart.title": "Score Comparison",
    "board.note": "Overall reports HardBench-Core v3.1 (Denoised Classic DW2) over 580 atomic scoring points across 65 games, weighting hidden checks 4× and capping each game at 2.5%. Per-row badges mark models evaluated on fewer than 65 tasks. Open any model for its dedicated profile with dual-track results, capability dimensions, evaluation buckets, and genre breakdown.",
    "why.title": "Why 3DGameAgentBench",
    "why.subtitle": "Built for real long-horizon game engineering, not one-shot demos.",
    "why.stat.games": "playable 3D games",
    "why.stat.atoms": "atomic scoring checks",
    "why.stat.hidden": "hidden check weight",
    "why.stat.genres": "official game genres",
    "why.card1.label": "5–11 rounds",
    "why.card1.title": "Multi-Turn Same-Codebase Evolution",
    "why.card1.body": "Instead of scoring a one-shot prompt, each task unfolds over 5–11 consecutive feature requests on the same 3D game codebase — testing whether agents can extend systems cleanly without breaking what already works.",
    "why.card1.more": "Long-horizon iteration",
    "why.card2.label": "dual-track",
    "why.card2.title": "Runtime & Source Dual-Track Verification",
    "why.card2.body": "Games are launched and probed in headless Chromium for live interaction, physics, and visual HUD checks, paired with full-source verification for deep rule compliance — rewarding real behavior over brittle code diffs.",
    "why.card2.more": "Behavior-first judging",
    "why.card3.label": "IRT-DW2",
    "why.card3.title": "Hidden-Weighted & Anti-Gaming Scoring",
    "why.card3.body": "580 audited atomic checks combine 4× hidden weighting, difficulty-squared weighting, a 2.5% per-game cap, and 1PL IRT calibration — blocking shortcut gaming and keeping ~45 points of headroom for next-gen models.",
    "why.card3.more": "Zero-drift calibration",
    "why.card4.label": "4 dims · 9 genres",
    "why.card4.title": "Diagnostic Multi-Dimensional Profiles",
    "why.card4.body": "Independent per-dimension IRT separates strengths across Core Mechanics, Physics & Timing, Interaction, and Rendering & UI over 9 game genres — revealing sharp capability trade-offs hidden by a single headline score.",
    "why.card4.more": "Explore the rankings",
    "genres.label": "9 Official Genres",
    "genre.1": "Action Adventure",
    "genre.2": "Sports",
    "genre.3": "Shooter & Combat",
    "genre.4": "Exploration & Survival",
    "genre.5": "Strategy & Command",
    "genre.6": "Racing & Driving",
    "genre.7": "Simulation & Tycoon",
    "genre.8": "Puzzle",
    "genre.9": "Casual & Rhythm",
    "community.title": "Community",
    "community.intro": "Reach the research team or join our Feishu group for updates and playable demos.",
    "community.feishu": "Feishu group",
    "community.qrTitle": "Scan to join the Feishu group",
    "footer.contact": "Contact",
    "footer.github": "GitHub ↗",
    "team.title": "Team",
    "team.lead": "Meet the 93 contributors to 3DGameAgentBench.",
    "team.projectLead": "Project Lead",
    "team.coreTeam": "Core Team",
    "team.authors": "Authors",
    "team.contact": "Contact",
    "team.initiator": "Project Initiator",
    "team.coFirst": "Co-first Author",
    "team.coreCount": "15 members",
    "team.authorCount": "77 authors",
    "team.emblems": "Click an emblem to enlarge it",
    "team.author": "Author",
    "team.member": "Member",
    "team.affiliation": "Affiliation",
    "comingSoon.github": "GitHub repository",
    "comingSoon.paper": "Paper",
    "comingSoon.headerGithub": "GitHub",
    "comingSoon.headerPaper": "Paper",
    "emblem.zoom": "Click to enlarge",
    "tooltip.github": "GitHub · Coming soon",
    "tooltip.paper": "Paper · Coming soon",
    "lang.toggle": "中文",
    "lang.label": "Switch to Chinese",
  },
  zh: {
    "v.version": "评测版本",
    "v.tag": "65 款 3D 游戏 · 每款 5–11 轮",
    "v.title1": "评测编程智能体如何应对",
    "v.title2": "持续变化的游戏开发需求",
    "v.lead": "智能体能否在加入新功能时保住已有玩法？我们在最终交付的游戏上，既测试最后一轮的新要求，也检查此前仍然有效的需求。",
    "v.paper": "评估方法",
    "v.figures": "评估方法",
    "v.tests": "项行为测试",
    "v.requests": "轮用户请求",
    "v.models": "个参评模型",
    "v.intro": "默认按综合模块得分（%）排序。点击表头切换排序，点击模型查看各子系统表现。",
    "v.overall": "综合",
    "v.earlier": "早轮需求",
    "v.final": "末轮需求",
    "v.module": "模块",
    "v.atom": "原子",
    "v.game": "游戏",
    "v.average": "平均值",
    "v.suite": "测试集",
    "v.how": "如何解读分数",
    "v.scoring": "三组分数都来自最终交付的游戏。早轮测试覆盖 61 款游戏中仍有效的先前需求，末轮测试覆盖全部 65 款游戏的最后一次请求。综合分使用全部 1,071 项测试单独拟合。",
    "v.scoreDef": "模块得分取各模块内全部测试通过的拟合概率的均值。原子通过率对单项测试取平均。整题通过率中，任一项明确失败，该游戏即得零分。未决测试的通过概率由 1PL-IRT 模型估计。",
    "v.judge": "主表采用 Step-5 的判决，并复核其与 GPT-6.1-Terra 的直接分歧。每列最优值加粗，次优值加下划线。",
    "v.download": "下载榜单数据",
    "v.caption": "1.0 版共 25 个模型在 65 款游戏上的评测结果，单位为百分比。",
    "v.metric.overall": "综合 · 模块",
    "v.metric.atom": "综合 · 原子",
    "v.metric.game": "综合 · 游戏",
    "v.metric.earlierModule": "早轮需求 · 模块",
    "v.metric.earlierAtom": "早轮需求 · 原子",
    "v.metric.finalModule": "末轮需求 · 模块",
    "v.metric.finalAtom": "末轮需求 · 原子",
    "v.method": "每轮开发都会留下可玩的版本。排行榜只计入最终交付版本的成绩。",
    "v.zoom": "查看原图",
    "v.example": "在《远征生存》中，开门需要 5 份食物。玩家只带 3 份时，按 E 应收到拒绝提示。测试随后按下 W，确认玩家确实无法穿过这扇门。",
    "v.alt": "《远征生存》各轮版本中门禁规则的测试流程",
    "nav.home": "首页",
    "nav.team": "团队",
    "hero.badge": "HardBench-Core v3.1 · 65 款 3D 游戏",
    "hero.subtitle.1": "面向多轮迭代式 3D 游戏开发的",
    "hero.subtitle.2": "编程智能体基准评测",
    "hero.lead": "智能体需在同一代码库上历经 5–11 轮连续需求演进，打造可玩的 Three.js 3D 游戏——结合真实浏览器交互与源码双轨核验，并采用抗刷榜 IRT-DW2 口径计分。",
    "hero.leaderboard": "查看排行榜",
    "hero.play": "进入试玩竞技场",
    "hero.github": "GitHub",
    "hero.paper": "论文",
    "hero.hud.drag": "拖拽旋转视角",
    "hero.hud.engine": "Three.js · 实时 3D",
    "kpi.games": "款可玩 3D 游戏",
    "kpi.atoms": "条原子级评分点",
    "kpi.genres": "大官方游戏品类",
    "kpi.systems": "个模型评测结果",
    "leaderboard.title": "排行榜",
    "leaderboard.intro": "HardBench-Core v3.1 最新展示 25 个模型在 65 款 3D 游戏、580 条原子评分点上的成绩。未满 65 题的模型在行内标注题量。点击模型进入专属详情页，点击列头可即时重排。",
    "leaderboard.schedule": "HardBench-Core v3.1 快照 · 2026-12-14 · 展示 25 个模型；每行徽标标注未满 65 题的覆盖情况。",
    "board.rank": "排名",
    "board.model": "模型",
    "board.overall": "总分",
    "board.core": "核心机制",
    "board.physics": "物理与时序",
    "board.interaction": "操作交互",
    "board.render": "画面与界面",
    "chart.title": "模型得分柱状对比",
    "board.note": "总分为 HardBench-Core v3.1（去噪经典 DW2）口径，覆盖 65 款游戏的 580 条原子评分点，其中隐藏评分点权重 4×、单题上限 2.5%。每行徽标标注未满 65 题的模型覆盖情况。点击任意模型进入专属详情页，查看双轨成绩、能力维度、评估分桶与游戏品类画像。",
    "why.title": "为什么是 3DGameAgentBench",
    "why.subtitle": "面向真实长程游戏工程，而非一次成稿的玩具演示。",
    "why.stat.games": "款可玩 3D 游戏",
    "why.stat.atoms": "条原子级评分点",
    "why.stat.hidden": "隐藏评分点权重",
    "why.stat.genres": "大官方游戏品类",
    "why.card1.label": "5–11 轮演进",
    "why.card1.title": "多轮同仓持续演进",
    "why.card1.body": "告别“一份文档一次成稿”。每道题包含 5–11 轮连续递增的开发需求，智能体必须在同一份 3D 游戏代码库上不断扩展机制与界面，真正考验长程工程维护能力。",
    "why.card1.more": "长程迭代开发",
    "why.card2.label": "双轨核验",
    "why.card2.title": "浏览器运行 + 源码双轨验证",
    "why.card2.body": "在无头 Chromium 中真实拉起游戏，自动完成交互操作、状态抓取与视觉 HUD 检查，并结合全源码核验深度规则合规——只看真实行为，不绑死代码写法。",
    "why.card2.more": "行为导向判定",
    "why.card3.label": "IRT-DW2",
    "why.card3.title": "隐藏加权与抗刷榜校准",
    "why.card3.body": "580 条经多轮盲审清洗的原子评分点，叠加 4× 隐藏权重、难度平方加权、单题 2.5% 封顶与 1PL IRT 校准——有效阻断刷榜捷径，并为未来模型留出约 45 分演进空间。",
    "why.card3.more": "零漂移科学计分",
    "why.card4.label": "4 维度 · 9 品类",
    "why.card4.title": "多维能力与全品类画像",
    "why.card4.body": "通过分维度独立 IRT 拆解核心机制、物理时序、操作交互与画面 UI 四大能力，横跨 9 大官方游戏品类，让总分背后真实的模型偏科一目了然。",
    "why.card4.more": "查看分维排名",
    "genres.label": "覆盖 9 大游戏品类",
    "genre.1": "动作冒险",
    "genre.2": "体育竞技",
    "genre.3": "射击战斗",
    "genre.4": "探索生存",
    "genre.5": "策略指挥",
    "genre.6": "竞速驾驶",
    "genre.7": "模拟经营",
    "genre.8": "益智解谜",
    "genre.9": "休闲与节奏",
    "community.title": "社区与交流",
    "community.intro": "联系研究团队，或加入飞书交流群获取最新进展与试玩入口。",
    "community.feishu": "飞书交流群",
    "community.qrTitle": "飞书扫码加入交流群",
    "footer.contact": "联系我们",
    "footer.github": "GitHub ↗",
    "team.title": "团队",
    "team.lead": "共同构建 3DGameAgentBench 的 93 位作者。",
    "team.projectLead": "项目负责人",
    "team.coreTeam": "核心团队",
    "team.authors": "作者名单",
    "team.contact": "联系我们",
    "team.initiator": "项目发起人",
    "team.coFirst": "共同第一作者",
    "team.coreCount": "15 位成员",
    "team.authorCount": "77 位作者",
    "team.emblems": "点击徽标可放大查看",
    "team.author": "作者",
    "team.member": "成员",
    "team.affiliation": "所属机构",
    "comingSoon.github": "GitHub 仓库",
    "comingSoon.paper": "论文",
    "comingSoon.headerGithub": "GitHub",
    "comingSoon.headerPaper": "论文",
    "emblem.zoom": "点击放大查看",
    "tooltip.github": "GitHub · 即将上线",
    "tooltip.paper": "论文 · 即将上线",
    "lang.toggle": "EN",
    "lang.label": "Switch to English",
  },
};

const STORAGE_KEY = "3dgameagentbench.lang";

globalThis.__siteI18n = { copy: COPY };

function readSaved() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "zh" || saved === "en" ? saved : null;
  } catch {
    return null;
  }
}

function apply(lang) {
  const table = COPY[lang] || COPY.en;
  for (const node of document.querySelectorAll("[data-i18n]")) {
    const text = table[node.dataset.i18n];
    if (typeof text === "string") node.textContent = text;
  }
  for (const node of document.querySelectorAll("[data-i18n-alt]")) {
    const text = table[node.dataset.i18nAlt];
    if (text) node.alt = text;
  }
  for (const node of document.querySelectorAll("[data-i18n-aria]")) {
    const text = table[node.dataset.i18nAria];
    if (typeof text === "string") node.setAttribute("aria-label", text);
  }
  for (const node of document.querySelectorAll("[data-i18n-title]")) {
    const text = table[node.dataset.i18nTitle];
    if (typeof text === "string") node.setAttribute("title", text);
  }
  for (const node of document.querySelectorAll("[data-i18n-tooltip]")) {
    const text = table[node.dataset.i18nTooltip];
    if (typeof text === "string") node.setAttribute("data-tooltip", text);
  }
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  for (const button of document.querySelectorAll("[data-lang-toggle]")) {
    button.textContent = table["lang.toggle"];
    button.setAttribute("aria-label", table["lang.label"]);
    button.setAttribute("aria-pressed", String(lang === "zh"));
  }
  const activeSortLabel = document.querySelector('#leaderboard .board-sort-btn[aria-pressed="true"] span[data-i18n]');
  const metricEl = document.getElementById("board-chart-metric");
  if (activeSortLabel && metricEl) {
    metricEl.textContent = activeSortLabel.closest("button").getAttribute("aria-label") || activeSortLabel.textContent;
  }
}

let current = readSaved() || "en";
apply(current);

document.addEventListener("DOMContentLoaded", () => {
  for (const button of document.querySelectorAll("[data-lang-toggle]")) {
    button.addEventListener("click", () => {
      current = current === "zh" ? "en" : "zh";
      try { localStorage.setItem(STORAGE_KEY, current); } catch { /* optional */ }
      apply(current);
    });
  }
  apply(current);
});

addEventListener("storage", event => {
  if (event.key !== STORAGE_KEY) return;
  current = event.newValue === "zh" ? "zh" : "en";
  apply(current);
});
