// Bilingual copy for the site. English is the default; the toggle in the header
// switches every element carrying data-i18n and remembers the choice.
const COPY = {
  en: {
    "nav.home": "Home",
    "nav.team": "Team",
    "hero.subtitle.1": "Benchmarking Coding Agents on Iterative",
    "hero.subtitle.2": "Multi-Turn Game Development",
    "hero.leaderboard": "View leaderboard",
    "hero.play": "Try the games",
    "hero.github": "GitHub",
    "hero.paper": "Paper",
    "leaderboard.title": "Leaderboard",
    "leaderboard.intro": "Seven systems on 65 3D games, graded by 594 scoring points.",
    "board.rank": "Rank",
    "board.model": "Model",
    "board.overall": "Overall",
    "board.core": "Core mechanics",
    "board.physics": "Physics & timing",
    "board.interaction": "Interaction",
    "board.render": "Rendering & UI",
    "board.note":
      "Overall is the IRT-DW2 score over 594 scoring points across 65 games, with hidden points weighted four times to resist overfitting to the visible set. Capability columns come from independent per-dimension IRT fits. Audio is measured on five points only and reported separately rather than ranked. The technical report covers all 17 evaluated systems.",
    "why.title": "Why 3DGameAgentBench",
    "why.subtitle": "A user who keeps changing their mind. Verifiable results.",
    "why.stat.rounds": "requirement rounds per task",
    "why.stat.codebase": "codebase, every round",
    "why.stat.scores": "scores per system",
    "why.stat.dims": "scoring dimensions per round",
    "why.card1.title": "Iterative, Not One-Shot",
    "why.card2.title": "Behaviour, Not Diffs",
    "why.card3.title": "Regressions Count",
    "why.card4.title": "Score the Whole Trajectory",
    "why.card1.body":
      "Most agent benchmarks hand over one requirement document and score one final artifact. Here a task is a sequence of 4–8 user requests: build a 3D game, then add a combo system, change a scoring value, add a start screen and a countdown — all in the same project.",
    "why.card2.body":
      "Each round the harness opens the agent's game in a browser and checks pre-designed scoring points — \"clicking a mole adds 25 points\", \"the game ends when the countdown hits zero\". Same behaviour earns credit however the code is written.",
    "why.card3.body":
      "Each round is scored on new features (0.4), regressions in earlier features (0.4) and requested removals (0.2). Nothing hides behind a good final screenshot: the leaderboard reports a trajectory score over all rounds next to the final-state score.",
    "why.card4.body":
      "Results aggregate into a trajectory score and a final-state score for each \"model + CLI\" combination. Every task ships with its reference rounds and grading rubric, so the leaderboard is reproducible rather than anecdotal.",
    "why.card1.more": "A running conversation",
    "why.card2.more": "How scoring works",
    "why.card3.more": "Trace versus final state",
    "why.card4.more": "See the leaderboard",
    "community.title": "Community",
    "community.intro": "Contact the team or join the Feishu group.",
    "community.feishu": "Feishu group",
    "community.qrTitle": "Scan to join the Feishu group",
    "footer.contact": "Contact",
    "footer.github": "GitHub ↗",
    "team.title": "Team",
    "team.lead": "The core team behind 3DGameAgentBench, followed by the full author list in alphabetical order.",
    "team.projectLead": "Project Lead",
    "team.coreTeam": "Core Team",
    "team.authors": "Authors",
    "team.contact": "Contact",
    "team.initiator": "Project Initiator",
    "team.coFirst": "Co-first Author",
    "team.coreContribution": "Core Contribution",
    "team.coreCount": "16 members",
    "team.alphabetical": "alphabetical",
    "team.authorCount": "61 authors",
    "team.authorOrder": "Alphabetical by family name",
    "team.emblems": "Click an emblem to enlarge it",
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
    "nav.home": "首页",
    "nav.team": "团队",
    "hero.subtitle.1": "面向多轮迭代式游戏开发的",
    "hero.subtitle.2": "编程智能体基准评测",
    "hero.leaderboard": "查看排行榜",
    "hero.play": "试玩游戏",
    "hero.github": "GitHub",
    "hero.paper": "论文",
    "leaderboard.title": "排行榜",
    "leaderboard.intro": "七套系统在 65 款 3D 游戏上的成绩，由 594 个评分点判定。",
    "board.rank": "排名",
    "board.model": "模型",
    "board.overall": "总分",
    "board.core": "核心机制",
    "board.physics": "物理与时序",
    "board.interaction": "操作交互",
    "board.render": "画面与界面",
    "board.note":
      "总分为 IRT-DW2 口径，覆盖 65 款游戏的 594 个评分点，其中隐藏评分点权重为四倍，以抑制对可见题集的过拟合。能力列来自各维度独立拟合的 IRT 分数。音频仅有 5 个评分点，单独报告而不参与排名。完整结果见技术报告（共 17 套评测系统）。",
    "why.title": "为什么是 3DGameAgentBench",
    "why.subtitle": "一个不断改主意的用户。可验证的结果。",
    "why.stat.rounds": "每题的需求轮数",
    "why.stat.codebase": "每轮都在同一份代码上",
    "why.stat.scores": "每套系统的分数",
    "why.stat.dims": "每轮的评分维度",
    "why.card1.title": "多轮迭代，而非一次成稿",
    "why.card2.title": "验证行为，而非比对代码",
    "why.card3.title": "回归同样计入",
    "why.card4.title": "对整条轨迹打分",
    "why.card1.body":
      "多数智能体基准只给一份需求文档、只看一个最终产物。这里的每道题是一串 4–8 轮的连续需求：先做出一个 3D 游戏，再加连击系统，再改数值，再加开始界面与倒计时——全部在同一个工程里完成。",
    "why.card2.body":
      "每轮结束后，评测框架会在浏览器里打开智能体写的游戏，逐条检查预先设计的评分点——例如「点击地鼠加 25 分」「倒计时归零游戏结束」。只要行为一致，代码怎么写都得分。",
    "why.card3.body":
      "每轮分别按新功能（0.4）、旧功能回归（0.4）、按要求删除（0.2）计分。漂亮的最终截图掩盖不了问题：排行榜同时给出全轮轨迹分与终态分。",
    "why.card4.body":
      "结果汇总为每个「模型 + CLI」组合的轨迹分与终态分。每道题都附带参考轮次与评分标准，因此排行榜可复现，而非口口相传。",
    "why.card1.more": "一轮真实对话",
    "why.card2.more": "评分如何工作",
    "why.card3.more": "轨迹分与终态分",
    "why.card4.more": "查看排行榜",
    "community.title": "社区",
    "community.intro": "联系团队或加入飞书交流群。",
    "community.feishu": "飞书交流群",
    "community.qrTitle": "飞书扫码加入交流群",
    "footer.contact": "联系我们",
    "footer.github": "GitHub ↗",
    "team.title": "团队",
    "team.lead": "3DGameAgentBench 的核心团队，以及按姓氏字母排序的完整作者名单。",
    "team.projectLead": "项目负责人",
    "team.coreTeam": "核心团队",
    "team.authors": "作者名单",
    "team.contact": "联系我们",
    "team.initiator": "项目发起人",
    "team.coFirst": "共同第一作者",
    "team.coreContribution": "核心贡献",
    "team.coreCount": "16 位成员",
    "team.alphabetical": "按姓氏排序",
    "team.authorCount": "61 位作者",
    "team.authorOrder": "按姓氏字母排序",
    "team.emblems": "点击徽标可放大查看",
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

// Expose for modules that need a localised phrase before touching the DOM.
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
  // Localised attributes for controls that describe themselves.
  for (const node of document.querySelectorAll("[data-i18n-aria]")) {
    const text = table[node.dataset.i18nAria];
    if (typeof text === "string") node.setAttribute("aria-label", text);
  }
  // Native title tooltips (emblem thumbnails) follow the same switch.
  for (const node of document.querySelectorAll("[data-i18n-title]")) {
    const text = table[node.dataset.i18nTitle];
    if (typeof text === "string") node.setAttribute("title", text);
  }
  // Hover tooltips are drawn from data-tooltip via CSS, so update the attribute.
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
}

// Default is English. The saved choice wins; the browser language is ignored so
// the published site always opens in English until someone switches.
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
