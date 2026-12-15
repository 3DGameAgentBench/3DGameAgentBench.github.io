// Interactive 3D wireframe showcase in Hero + sortable leaderboard columns.

function initHero3D() {
  const canvas = document.getElementById("hero-3d-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  // Build a stylized 3D arena: outer icosahedron + inner cube + ground grid
  const phi = (1 + Math.sqrt(5)) / 2;
  const rawIco = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
  ];
  const icoVerts = rawIco.map(([x, y, z]) => {
    const len = Math.hypot(x, y, z);
    return [x / len * 1.18, y / len * 1.18, z / len * 1.18];
  });
  const icoEdges = [];
  for (let i = 0; i < icoVerts.length; i++) {
    for (let j = i + 1; j < icoVerts.length; j++) {
      const d = Math.hypot(
        icoVerts[i][0] - icoVerts[j][0],
        icoVerts[i][1] - icoVerts[j][1],
        icoVerts[i][2] - icoVerts[j][2]
      );
      if (d < 1.35) icoEdges.push([i, j]);
    }
  }

  const c = 0.56;
  const cubeVerts = [
    [-c, -c, -c], [c, -c, -c], [c, c, -c], [-c, c, -c],
    [-c, -c, c], [c, -c, c], [c, c, c], [-c, c, c],
  ];
  const cubeEdges = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];

  // Ground plane grid lines
  const gridLines = [];
  const gSize = 2.0;
  const gSteps = 6;
  const gY = 1.18;
  for (let i = 0; i <= gSteps; i++) {
    const t = -gSize + (2 * gSize * i) / gSteps;
    gridLines.push([[t, gY, -gSize], [t, gY, gSize]]);
    gridLines.push([[-gSize, gY, t], [gSize, gY, t]]);
  }

  let rotY = 0.55;
  let rotX = 0.28;
  let velY = 0.0045;
  let velX = 0;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let rafId = 0;

  function getPalette() {
    const cs = getComputedStyle(document.documentElement);
    return {
      accent: cs.getPropertyValue("--accent").trim() || "#d97757",
      iris: cs.getPropertyValue("--iris").trim() || "#8c6a46",
      text: cs.getPropertyValue("--text").trim() || "#1a1816",
      line: cs.getPropertyValue("--line").trim() || "#e5dfd5",
      dark: document.documentElement.dataset.theme === "dark",
    };
  }

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    width = Math.max(240, Math.round(rect.width));
    height = Math.max(180, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function project([x, y, z], cosY, sinY, cosX, sinX) {
    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;
    const dist = 4.2;
    const scale = (Math.min(width, height) * 0.44 * dist) / (dist + z2);
    return [width * 0.5 + x1 * scale, height * 0.47 + y2 * scale, z2];
  }

  function draw(now = 0) {
    const pal = getPalette();
    ctx.clearRect(0, 0, width, height);

    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);

    // 1. Perspective ground grid
    ctx.lineWidth = 1;
    ctx.strokeStyle = pal.dark ? "rgba(244, 240, 234, 0.08)" : "rgba(26, 24, 22, 0.08)";
    ctx.beginPath();
    for (const [a, b] of gridLines) {
      const pa = project(a, cosY, sinY, cosX, sinX);
      const pb = project(b, cosY, sinY, cosX, sinX);
      ctx.moveTo(pa[0], pa[1]);
      ctx.lineTo(pb[0], pb[1]);
    }
    ctx.stroke();

    // 2. Outer icosahedron
    const pIco = icoVerts.map(v => project(v, cosY, sinY, cosX, sinX));
    for (const [i, j] of icoEdges) {
      const a = pIco[i];
      const b = pIco[j];
      const depth = (a[2] + b[2]) * 0.5;
      const alpha = Math.max(0.16, Math.min(0.68, 0.44 - depth * 0.16));
      ctx.strokeStyle = pal.dark
        ? `rgba(244, 240, 234, ${alpha.toFixed(2)})`
        : `rgba(26, 24, 22, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
    }

    // 3. Inner counter-rotating terracotta cube
    const innerAngle = -rotY * 1.45;
    const icY = Math.cos(innerAngle);
    const isY = Math.sin(innerAngle);
    const pCube = cubeVerts.map(v => project(v, icY, isY, cosX, sinX));
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    for (const [i, j] of cubeEdges) {
      ctx.moveTo(pCube[i][0], pCube[i][1]);
      ctx.lineTo(pCube[j][0], pCube[j][1]);
    }
    ctx.stroke();

    // 4. Vertex nodes on icosahedron + orbiting probe dot
    for (const p of pIco) {
      const r = Math.max(1.8, 3.1 - p[2] * 0.7);
      ctx.fillStyle = p[2] < 0 ? pal.accent : pal.iris;
      ctx.beginPath();
      ctx.arc(p[0], p[1], r, 0, Math.PI * 2);
      ctx.fill();
    }

    const t = now * 0.0012;
    const orbitPt = project([Math.cos(t) * 1.5, Math.sin(t * 1.3) * 0.35, Math.sin(t) * 1.5], cosY, sinY, cosX, sinX);
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.arc(orbitPt[0], orbitPt[1], 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.arc(orbitPt[0], orbitPt[1], 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function tick(now) {
    if (!dragging) {
      rotY += velY;
      rotX += velX;
      velY += (0.0042 - velY) * 0.03;
      velX *= 0.92;
      rotX = Math.max(-0.7, Math.min(0.85, rotX));
    }
    draw(now);
    if (!reducedMotion.matches && document.documentElement.dataset.motion !== "off") {
      rafId = requestAnimationFrame(tick);
    }
  }

  const wrap = canvas.parentElement;
  wrap.addEventListener("pointerdown", e => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    wrap.setPointerCapture?.(e.pointerId);
  });
  wrap.addEventListener("pointermove", e => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    rotY += dx * 0.008;
    rotX = Math.max(-0.85, Math.min(0.85, rotX + dy * 0.008));
    velY = dx * 0.0025;
    velX = dy * 0.0025;
    if (reducedMotion.matches) draw(performance.now());
  });
  const endDrag = () => { dragging = false; };
  wrap.addEventListener("pointerup", endDrag);
  wrap.addEventListener("pointercancel", endDrag);

  resize();
  addEventListener("resize", () => { resize(); draw(performance.now()); });
  new MutationObserver(() => draw(performance.now())).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  if (reducedMotion.matches || document.documentElement.dataset.motion === "off") {
    draw(0);
  } else {
    rafId = requestAnimationFrame(tick);
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(rafId);
    else if (!reducedMotion.matches) rafId = requestAnimationFrame(tick);
  });
}

function initSortableBoard() {
  const table = document.querySelector("#leaderboard .board-table");
  if (!table) return;
  const tbody = table.querySelector("tbody");
  const buttons = Array.from(table.querySelectorAll("thead .board-sort-btn"));
  if (!tbody || !buttons.length) return;

  const rows = Array.from(tbody.querySelectorAll("tr.board-row"));
  const keys = ["overall", "core", "physics", "interaction", "render"];

  const scoreOf = (row, key) => {
    if (!row.dataset[key]) return -Infinity;
    const value = Number(row.dataset[key]);
    return Number.isFinite(value) ? value : -Infinity;
  };

  // Mark highest score in each capability column
  for (let colIdx = 1; colIdx < keys.length; colIdx++) {
    const key = keys[colIdx];
    let best = -Infinity;
    for (const r of rows) {
      const v = scoreOf(r, key);
      if (v > best) best = v;
    }
    for (const r of rows) {
      const v = scoreOf(r, key);
      const cell = r.children[colIdx + 2]; // rank(0), model(1), overall(2), core(3)...
      if (cell && best > -Infinity && Math.abs(v - best) < 0.001) cell.classList.add("board-cell-best");
    }
  }

  function sortBy(key) {
    rows.sort((a, b) => scoreOf(b, key) - scoreOf(a, key));
    rows.forEach((row, idx) => {
      const rankCell = row.querySelector(".board-rank");
      if (rankCell) rankCell.textContent = String(idx + 1).padStart(2, "0");
      row.classList.toggle("board-leader", idx === 0);
      tbody.appendChild(row);
    });
    buttons.forEach(btn => {
      const active = btn.dataset.sortKey === key;
      btn.setAttribute("aria-pressed", String(active));
      const th = btn.closest("th");
      if (th) th.setAttribute("aria-sort", active ? "descending" : "none");
    });
    renderBarChart(key);
  }

  buttons.forEach(btn => {
    btn.addEventListener("click", () => sortBy(btn.dataset.sortKey));
  });
}

const MODEL_DETAILS = {
  "gpt62astra-codex": {
    name: "GPT-6.2 Astra",
    agent: "Codex",
    logo: "./assets/models/logo-openai.png",
    rank: 1,
    overall: 55.3,
    raw: 54.5,
    ci: "[47.2%, 63.1%]",
    pass: 359, fail: 79, unk: 142, decPct: 75.5,
    s1: { rank: 2, score: 58.2 }, s2: { rank: 1, score: 55.0 },
    vis: { hidden: 54.8, hiddenRk: 2, pub: 58.4, pubRk: 1 },
    evals: [
      { en: "Visual & Multimodal", zh: "视觉/多模态整合", score: 56.2, rank: 1 },
      { en: "Pure State Logic", zh: "纯状态逻辑", score: 53.5, rank: 1 },
      { en: "3D Geometry & Space", zh: "3D几何与空间", score: 55.0, rank: 3 },
    ],
    caps: [
      { en: "Core Mechanics", zh: "核心机制与状态机", score: 57.6, rank: 2 },
      { en: "Physics & Timing", zh: "物理、碰撞与时序", score: 46.6, rank: 2 },
      { en: "Interaction", zh: "操作与交互响应", score: 61.9, rank: 3 },
      { en: "Rendering & UI", zh: "画面渲染与UI/HUD", score: 61.3, rank: 1 },
      { en: "Audio (Tier-C)", zh: "音频表现 †", score: 36.2, rank: 1 },
    ],
    genres: [
      { en: "Action Adventure", zh: "动作冒险", score: 43.6, rank: 3 },
      { en: "Sports", zh: "体育竞技", score: 66.4, rank: 2 },
      { en: "Shooter & Combat", zh: "射击战斗", score: 64.8, rank: 1 },
      { en: "Exploration & Survival", zh: "探索生存", score: 58.1, rank: 1 },
      { en: "Strategy & Command", zh: "策略指挥", score: 37.1, rank: 6 },
      { en: "Racing & Driving", zh: "竞速驾驶", score: 70.4, rank: 1 },
      { en: "Simulation & Tycoon", zh: "模拟经营", score: 51.9, rank: 1 },
      { en: "Puzzle †", zh: "益智解谜 †", score: 37.0, rank: 3 },
      { en: "Casual & Rhythm †", zh: "休闲与节奏 †", score: 67.0, rank: 2 },
    ],
  },
  "gpt62sol": {
    name: "GPT-6.2 Sol",
    agent: "Codex",
    logo: "./assets/models/logo-openai.png",
    rank: 2,
    overall: 55.0,
    raw: 53.7,
    ci: "[47.1%, 62.4%]",
    pass: 344, fail: 101, unk: 135, decPct: 76.7,
    s1: { rank: 1, score: 58.8 }, s2: { rank: 2, score: 52.7 },
    vis: { hidden: 55.7, hiddenRk: 1, pub: 52.6, pubRk: 3 },
    evals: [
      { en: "Visual & Multimodal", zh: "视觉/多模态整合", score: 55.4, rank: 2 },
      { en: "Pure State Logic", zh: "纯状态逻辑", score: 53.4, rank: 2 },
      { en: "3D Geometry & Space", zh: "3D几何与空间", score: 65.8, rank: 1 },
    ],
    caps: [
      { en: "Core Mechanics", zh: "核心机制与状态机", score: 58.8, rank: 1 },
      { en: "Physics & Timing", zh: "物理、碰撞与时序", score: 50.8, rank: 1 },
      { en: "Interaction", zh: "操作与交互响应", score: 65.6, rank: 1 },
      { en: "Rendering & UI", zh: "画面渲染与UI/HUD", score: 55.2, rank: 5 },
      { en: "Audio (Tier-C)", zh: "音频表现 †", score: 0.1, rank: 17 },
    ],
    genres: [
      { en: "Action Adventure", zh: "动作冒险", score: 46.6, rank: 2 },
      { en: "Sports", zh: "体育竞技", score: 66.6, rank: 1 },
      { en: "Shooter & Combat", zh: "射击战斗", score: 56.6, rank: 2 },
      { en: "Exploration & Survival", zh: "探索生存", score: 50.8, rank: 2 },
      { en: "Strategy & Command", zh: "策略指挥", score: 58.0, rank: 1 },
      { en: "Racing & Driving", zh: "竞速驾驶", score: 62.3, rank: 2 },
      { en: "Simulation & Tycoon", zh: "模拟经营", score: 51.2, rank: 2 },
      { en: "Puzzle †", zh: "益智解谜 †", score: 36.9, rank: 4 },
      { en: "Casual & Rhythm †", zh: "休闲与节奏 †", score: 59.5, rank: 9 },
    ],
  },
  "opus5.5": {
    name: "Claude Opus 5.5",
    agent: "Claude Code",
    logo: "./assets/models/logo-claude.png",
    rank: 4,
    overall: 42.1,
    raw: 40.9,
    ci: "[36.2%, 48.2%]",
    pass: 328, fail: 140, unk: 112, decPct: 80.7,
    s1: null, s2: null,
    vis: { hidden: 40.1, hiddenRk: 3, pub: 53.9, pubRk: 2 },
    evals: [
      { en: "Visual & Multimodal", zh: "视觉/多模态整合", score: 42.6, rank: 3 },
      { en: "Pure State Logic", zh: "纯状态逻辑", score: 38.4, rank: 5 },
      { en: "3D Geometry & Space", zh: "3D几何与空间", score: 58.0, rank: 2 },
    ],
    caps: [
      { en: "Core Mechanics", zh: "核心机制与状态机", score: 45.4, rank: 3 },
      { en: "Physics & Timing", zh: "物理、碰撞与时序", score: 34.3, rank: 3 },
      { en: "Interaction", zh: "操作与交互响应", score: 52.4, rank: 5 },
      { en: "Rendering & UI", zh: "画面渲染与UI/HUD", score: 42.1, rank: 7 },
      { en: "Audio (Tier-C)", zh: "音频表现 †", score: 7.8, rank: 2 },
    ],
    genres: [
      { en: "Action Adventure", zh: "动作冒险", score: 46.6, rank: 1 },
      { en: "Sports", zh: "体育竞技", score: 44.1, rank: 7 },
      { en: "Shooter & Combat", zh: "射击战斗", score: 44.7, rank: 6 },
      { en: "Exploration & Survival", zh: "探索生存", score: 43.4, rank: 3 },
      { en: "Strategy & Command", zh: "策略指挥", score: 34.7, rank: 8 },
      { en: "Racing & Driving", zh: "竞速驾驶", score: 40.7, rank: 7 },
      { en: "Simulation & Tycoon", zh: "模拟经营", score: 39.7, rank: 4 },
      { en: "Puzzle †", zh: "益智解谜 †", score: 27.9, rank: 7 },
      { en: "Casual & Rhythm †", zh: "休闲与节奏 †", score: 46.4, rank: 10 },
    ],
  },
  "gpt6astra": {
    name: "GPT-6 Astra",
    agent: "Codex",
    logo: "./assets/models/logo-openai.png",
    rank: 5,
    overall: 41.6,
    raw: 39.5,
    ci: "[34.7%, 50.6%]",
    pass: 321, fail: 137, unk: 122, decPct: 79.0,
    s1: null, s2: null,
    vis: { hidden: 39.8, hiddenRk: 4, pub: 50.6, pubRk: 4 },
    evals: [
      { en: "Visual & Multimodal", zh: "视觉/多模态整合", score: 38.9, rank: 5 },
      { en: "Pure State Logic", zh: "纯状态逻辑", score: 42.9, rank: 3 },
      { en: "3D Geometry & Space", zh: "3D几何与空间", score: 52.5, rank: 4 },
    ],
    caps: [
      { en: "Core Mechanics", zh: "核心机制与状态机", score: 42.4, rank: 6 },
      { en: "Physics & Timing", zh: "物理、碰撞与时序", score: 30.8, rank: 4 },
      { en: "Interaction", zh: "操作与交互响应", score: 62.9, rank: 2 },
      { en: "Rendering & UI", zh: "画面渲染与UI/HUD", score: 56.6, rank: 4 },
      { en: "Audio (Tier-C)", zh: "音频表现 †", score: 3.0, rank: 13 },
    ],
    genres: [
      { en: "Action Adventure", zh: "动作冒险", score: 37.7, rank: 7 },
      { en: "Sports", zh: "体育竞技", score: 48.1, rank: 3 },
      { en: "Shooter & Combat", zh: "射击战斗", score: 47.9, rank: 5 },
      { en: "Exploration & Survival", zh: "探索生存", score: 33.4, rank: 7 },
      { en: "Strategy & Command", zh: "策略指挥", score: 49.7, rank: 3 },
      { en: "Racing & Driving", zh: "竞速驾驶", score: 29.1, rank: 12 },
      { en: "Simulation & Tycoon", zh: "模拟经营", score: 40.1, rank: 3 },
      { en: "Puzzle †", zh: "益智解谜 †", score: 48.7, rank: 1 },
      { en: "Casual & Rhythm †", zh: "休闲与节奏 †", score: 42.5, rank: 12 },
    ],
  },
  "gpt5.6": {
    name: "GPT-5.6",
    agent: "Codex",
    logo: "./assets/models/logo-openai.png",
    rank: 12,
    overall: 33.0,
    raw: 31.9,
    ci: "[26.4%, 39.7%]",
    pass: 277, fail: 203, unk: 100, decPct: 82.8,
    s1: null, s2: null,
    vis: { hidden: 32.1, hiddenRk: 10, pub: 39.6, pubRk: 8 },
    evals: [
      { en: "Visual & Multimodal", zh: "视觉/多模态整合", score: 34.1, rank: 8 },
      { en: "Pure State Logic", zh: "纯状态逻辑", score: 32.8, rank: 9 },
      { en: "3D Geometry & Space", zh: "3D几何与空间", score: 27.1, rank: 12 },
    ],
    caps: [
      { en: "Core Mechanics", zh: "核心机制与状态机", score: 42.5, rank: 5 },
      { en: "Physics & Timing", zh: "物理、碰撞与时序", score: 16.5, rank: 16 },
      { en: "Interaction", zh: "操作与交互响应", score: 31.7, rank: 13 },
      { en: "Rendering & UI", zh: "画面渲染与UI/HUD", score: 34.8, rank: 13 },
      { en: "Audio (Tier-C)", zh: "音频表现 †", score: 3.1, rank: 12 },
    ],
    genres: [
      { en: "Action Adventure", zh: "动作冒险", score: 38.3, rank: 6 },
      { en: "Sports", zh: "体育竞技", score: 30.8, rank: 12 },
      { en: "Shooter & Combat", zh: "射击战斗", score: 50.8, rank: 3 },
      { en: "Exploration & Survival", zh: "探索生存", score: 30.9, rank: 9 },
      { en: "Strategy & Command", zh: "策略指挥", score: 13.4, rank: 17 },
      { en: "Racing & Driving", zh: "竞速驾驶", score: 32.1, rank: 10 },
      { en: "Simulation & Tycoon", zh: "模拟经营", score: 24.7, rank: 9 },
      { en: "Puzzle †", zh: "益智解谜 †", score: 33.1, rank: 5 },
      { en: "Casual & Rhythm †", zh: "休闲与节奏 †", score: 31.0, rank: 15 },
    ],
  },
  "opus5": {
    name: "Claude Opus 5",
    agent: "Claude Code",
    logo: "./assets/models/logo-claude.png",
    rank: 20,
    overall: 26.7,
    raw: 26.4,
    ci: "[21.6%, 31.7%]",
    pass: 242, fail: 247, unk: 91, decPct: 84.3,
    s1: null, s2: null,
    vis: { hidden: 26.0, hiddenRk: 14, pub: 31.1, pubRk: 16 },
    evals: [
      { en: "Visual & Multimodal", zh: "视觉/多模态整合", score: 27.6, rank: 14 },
      { en: "Pure State Logic", zh: "纯状态逻辑", score: 23.1, rank: 14 },
      { en: "3D Geometry & Space", zh: "3D几何与空间", score: 38.9, rank: 5 },
    ],
    caps: [
      { en: "Core Mechanics", zh: "核心机制与状态机", score: 29.2, rank: 14 },
      { en: "Physics & Timing", zh: "物理、碰撞与时序", score: 19.4, rank: 13 },
      { en: "Interaction", zh: "操作与交互响应", score: 32.0, rank: 12 },
      { en: "Rendering & UI", zh: "画面渲染与UI/HUD", score: 33.0, rank: 15 },
      { en: "Audio (Tier-C)", zh: "音频表现 †", score: 7.6, rank: 6 },
    ],
    genres: [
      { en: "Action Adventure", zh: "动作冒险", score: 21.7, rank: 15 },
      { en: "Sports", zh: "体育竞技", score: 17.6, rank: 17 },
      { en: "Shooter & Combat", zh: "射击战斗", score: 38.5, rank: 9 },
      { en: "Exploration & Survival", zh: "探索生存", score: 17.6, rank: 15 },
      { en: "Strategy & Command", zh: "策略指挥", score: 23.7, rank: 15 },
      { en: "Racing & Driving", zh: "竞速驾驶", score: 42.6, rank: 4 },
      { en: "Simulation & Tycoon", zh: "模拟经营", score: 27.3, rank: 8 },
      { en: "Puzzle †", zh: "益智解谜 †", score: 20.2, rank: 12 },
      { en: "Casual & Rhythm †", zh: "休闲与节奏 †", score: 66.0, rank: 4 },
    ],
  },
  "kimik3": {
    name: "Kimi K3",
    agent: "Kimi CLI",
    logo: "./assets/models/logo-kimi.jpeg",
    rank: 23,
    overall: 24.6,
    raw: 24.0,
    ci: "[19.2%, 30.1%]",
    pass: 230, fail: 257, unk: 93, decPct: 84.0,
    s1: null, s2: null,
    vis: { hidden: 23.8, hiddenRk: 15, pub: 31.1, pubRk: 17 },
    evals: [
      { en: "Visual & Multimodal", zh: "视觉/多模态整合", score: 30.0, rank: 12 },
      { en: "Pure State Logic", zh: "纯状态逻辑", score: 15.9, rank: 17 },
      { en: "3D Geometry & Space", zh: "3D几何与空间", score: 38.7, rank: 6 },
    ],
    caps: [
      { en: "Core Mechanics", zh: "核心机制与状态机", score: 26.1, rank: 17 },
      { en: "Physics & Timing", zh: "物理、碰撞与时序", score: 19.3, rank: 14 },
      { en: "Interaction", zh: "操作与交互响应", score: 29.8, rank: 14 },
      { en: "Rendering & UI", zh: "画面渲染与UI/HUD", score: 36.3, rank: 11 },
      { en: "Audio (Tier-C)", zh: "音频表现 †", score: 3.3, rank: 10 },
    ],
    genres: [
      { en: "Action Adventure", zh: "动作冒险", score: 16.5, rank: 17 },
      { en: "Sports", zh: "体育竞技", score: 28.4, rank: 14 },
      { en: "Shooter & Combat", zh: "射击战斗", score: 26.3, rank: 17 },
      { en: "Exploration & Survival", zh: "探索生存", score: 27.8, rank: 10 },
      { en: "Strategy & Command", zh: "策略指挥", score: 25.9, rank: 14 },
      { en: "Racing & Driving", zh: "竞速驾驶", score: 33.0, rank: 9 },
      { en: "Simulation & Tycoon", zh: "模拟经营", score: 23.0, rank: 11 },
      { en: "Puzzle †", zh: "益智解谜 †", score: 27.3, rank: 8 },
      { en: "Casual & Rhythm †", zh: "休闲与节奏 †", score: 12.4, rank: 17 },
    ],
  },
  "minimaxm31flash": {
    name: "MiniMax M3.1 Flash",
    agent: "MiniMax Code Cli",
    logo: "./assets/models/logo-minimax.svg",
    rank: 24,
    overall: 23.2,
    raw: 21.8,
    ci: "[18.2%, 28.2%]",
    pass: 241, fail: 222, unk: 117, decPct: 79.8,
    s1: null, s2: null,
    vis: { hidden: 21.3, hiddenRk: 17, pub: 33.4, pubRk: 13 },
    evals: [
      { en: "Visual & Multimodal", zh: "视觉/多模态整合", score: 24.4, rank: 17 },
      { en: "Pure State Logic", zh: "纯状态逻辑", score: 21.6, rank: 16 },
      { en: "3D Geometry & Space", zh: "3D几何与空间", score: 23.5, rank: 16 },
    ],
    caps: [
      { en: "Core Mechanics", zh: "核心机制与状态机", score: 27.3, rank: 15 },
      { en: "Physics & Timing", zh: "物理、碰撞与时序", score: 9.7, rank: 17 },
      { en: "Interaction", zh: "操作与交互响应", score: 29.3, rank: 15 },
      { en: "Rendering & UI", zh: "画面渲染与UI/HUD", score: 37.7, rank: 10 },
      { en: "Audio (Tier-C)", zh: "音频表现 †", score: 3.3, rank: 11 },
    ],
    genres: [
      { en: "Action Adventure", zh: "动作冒险", score: 23.3, rank: 13 },
      { en: "Sports", zh: "体育竞技", score: 27.6, rank: 15 },
      { en: "Shooter & Combat", zh: "射击战斗", score: 35.7, rank: 11 },
      { en: "Exploration & Survival", zh: "探索生存", score: 15.9, rank: 17 },
      { en: "Strategy & Command", zh: "策略指挥", score: 26.7, rank: 13 },
      { en: "Racing & Driving", zh: "竞速驾驶", score: 17.8, rank: 16 },
      { en: "Simulation & Tycoon", zh: "模拟经营", score: 12.6, rank: 16 },
      { en: "Puzzle †", zh: "益智解谜 †", score: 7.4, rank: 17 },
      { en: "Casual & Rhythm †", zh: "休闲与节奏 †", score: 64.1, rank: 5 },
    ],
  },
  "glm53flash": {
    name: "GLM-5.3-Flash",
    agent: "ZCode",
    logo: "./assets/models/logo-glm.png",
    rank: 22,
    overall: 25.4,
    raw: 23.8,
    ci: "[20.1%, 30.2%]",
    pass: 244, fail: 198, unk: 138, decPct: 76.2,
    s1: null, s2: null,
    vis: { hidden: 23.0, hiddenRk: 16, pub: 40.8, pubRk: 7 },
    evals: [
      { en: "Visual & Multimodal", zh: "视觉/多模态整合", score: 26.0, rank: 16 },
      { en: "Pure State Logic", zh: "纯状态逻辑", score: 24.0, rank: 13 },
      { en: "3D Geometry & Space", zh: "3D几何与空间", score: 26.6, rank: 13 },
    ],
    caps: [
      { en: "Core Mechanics", zh: "核心机制与状态机", score: 27.2, rank: 16 },
      { en: "Physics & Timing", zh: "物理、碰撞与时序", score: 19.5, rank: 12 },
      { en: "Interaction", zh: "操作与交互响应", score: 26.1, rank: 16 },
      { en: "Rendering & UI", zh: "画面渲染与UI/HUD", score: 41.6, rank: 8 },
      { en: "Audio (Tier-C)", zh: "音频表现 †", score: 7.8, rank: 4 },
    ],
    genres: [
      { en: "Action Adventure", zh: "动作冒险", score: 24.5, rank: 12 },
      { en: "Sports", zh: "体育竞技", score: 22.5, rank: 16 },
      { en: "Shooter & Combat", zh: "射击战斗", score: 28.3, rank: 14 },
      { en: "Exploration & Survival", zh: "探索生存", score: 22.4, rank: 13 },
      { en: "Strategy & Command", zh: "策略指挥", score: 39.2, rank: 5 },
      { en: "Racing & Driving", zh: "竞速驾驶", score: 31.7, rank: 11 },
      { en: "Simulation & Tycoon", zh: "模拟经营", score: 15.7, rank: 15 },
      { en: "Puzzle †", zh: "益智解谜 †", score: 20.7, rank: 11 },
      { en: "Casual & Rhythm †", zh: "休闲与节奏 †", score: 35.0, rank: 14 },
    ],
  },
  "deepseekv4pro": {
    name: "DeepSeek-V4-Pro",
    agent: "DeepSeek Harness",
    logo: "./assets/models/logo-deepseek.png",
    rank: 17,
    overall: 28.7,
    raw: 26.9,
    ci: "[21.7%, 35.2%]",
    pass: 253, fail: 191, unk: 136, decPct: 76.6,
    s1: null, s2: null,
    vis: { hidden: 27.7, hiddenRk: 13, pub: 33.4, pubRk: 15 },
    evals: [
      { en: "Visual & Multimodal", zh: "视觉/多模态整合", score: 31.9, rank: 12 },
      { en: "Pure State Logic", zh: "纯状态逻辑", score: 23.0, rank: 16 },
      { en: "3D Geometry & Space", zh: "3D几何与空间", score: 37.1, rank: 9 },
    ],
    caps: [
      { en: "Core Mechanics", zh: "核心机制与状态机", score: 32.9, rank: 14 },
      { en: "Physics & Timing", zh: "物理、碰撞与时序", score: 24.5, rank: 11 },
      { en: "Interaction", zh: "操作与交互响应", score: 20.6, rank: 18 },
      { en: "Rendering & UI", zh: "画面渲染与UI/HUD", score: 35.6, rank: 13 },
      { en: "Audio (Tier-C)", zh: "音频表现 †", score: 7.8, rank: 3 },
    ],
    genres: [
      { en: "Action Adventure", zh: "动作冒险", score: 32.6, rank: 9 },
      { en: "Sports", zh: "体育竞技", score: 28.9, rank: 14 },
      { en: "Shooter & Combat", zh: "射击战斗", score: 35.3, rank: 12 },
      { en: "Exploration & Survival", zh: "探索生存", score: 36.8, rank: 4 },
      { en: "Strategy & Command", zh: "策略指挥", score: 29.0, rank: 12 },
      { en: "Racing & Driving", zh: "竞速驾驶", score: 19.3, rank: 16 },
      { en: "Simulation & Tycoon", zh: "模拟经营", score: 21.8, rank: 13 },
      { en: "Puzzle †", zh: "益智解谜 †", score: 12.8, rank: 17 },
      { en: "Casual & Rhythm †", zh: "休闲与节奏 †", score: 60.1, rank: 9 },
    ],
  },
  "qwen4max": {
    name: "Qwen4-Max",
    agent: "Qoder Cli",
    logo: "./assets/models/logo-qwen.png",
    rank: 18,
    overall: 28.5,
    raw: 25.6,
    ci: "[23.4%, 35.2%]",
    pass: 280, fail: 186, unk: 114, decPct: 80.3,
    s1: null, s2: null,
    vis: { hidden: 27.5, hiddenRk: 13, pub: 33.9, pubRk: 12 },
    evals: [
      { en: "Visual & Multimodal", zh: "视觉/多模态整合", score: 27.9, rank: 13 },
      { en: "Pure State Logic", zh: "纯状态逻辑", score: 27.9, rank: 12 },
      { en: "3D Geometry & Space", zh: "3D几何与空间", score: 34.4, rank: 10 },
    ],
    caps: [
      { en: "Core Mechanics", zh: "核心机制与状态机", score: 33.4, rank: 12 },
      { en: "Physics & Timing", zh: "物理、碰撞与时序", score: 18.0, rank: 15 },
      { en: "Interaction", zh: "操作与交互响应", score: 34.0, rank: 11 },
      { en: "Rendering & UI", zh: "画面渲染与UI/HUD", score: 32.4, rank: 16 },
      { en: "Audio (Tier-C)", zh: "音频表现 †", score: 1.3, rank: 16 },
    ],
    genres: [
      { en: "Action Adventure", zh: "动作冒险", score: 22.7, rank: 14 },
      { en: "Sports", zh: "体育竞技", score: 37.2, rank: 11 },
      { en: "Shooter & Combat", zh: "射击战斗", score: 38.8, rank: 8 },
      { en: "Exploration & Survival", zh: "探索生存", score: 34.7, rank: 6 },
      { en: "Strategy & Command", zh: "策略指挥", score: 30.5, rank: 10 },
      { en: "Racing & Driving", zh: "竞速驾驶", score: 23.9, rank: 13 },
      { en: "Simulation & Tycoon", zh: "模拟经营", score: 11.2, rank: 17 },
      { en: "Puzzle †", zh: "益智解谜 †", score: 26.9, rank: 9 },
      { en: "Casual & Rhythm †", zh: "休闲与节奏 †", score: 38.5, rank: 13 },
    ],
  },
  "minimaxm4": {
    "name": "MiniMax-M4",
    "agent": "MiniMax Code Cli",
    "logo": "./assets/models/logo-minimax.svg",
    "rank": 3,
    "overall": 45.1,
    "raw": 41.9,
    "pass": 275,
    "fail": 111,
    "unk": 162,
    "decPct": 70.4,
    "theta": "+1.072",
    "coverage": 61,
    "ci": null,
    "s1": null,
    "s2": null,
    "vis": null,
    "evals": [],
    "caps": [],
    "genres": []
  },
  "geminineon": {
    "name": "Gemini 4 Neon",
    "agent": "Antigravity",
    "logo": "./assets/models/logo-google.png",
    "rank": 6,
    "overall": 40.5,
    "raw": 37.6,
    "pass": 311,
    "fail": 130,
    "unk": 139,
    "decPct": 76.0,
    "theta": "+1.007",
    "ci": null,
    "s1": null,
    "s2": null,
    "vis": null,
    "evals": [],
    "caps": [],
    "genres": []
  },
  "kimik3.1pro": {
    "name": "Kimi K3.1 Pro",
    "agent": "Kimi CLI",
    "logo": "./assets/models/logo-kimi.jpeg",
    "rank": 7,
    "overall": 38.3,
    "raw": 36.1,
    "pass": 320,
    "fail": 155,
    "unk": 105,
    "decPct": 81.9,
    "theta": "+0.843",
    "ci": null,
    "s1": null,
    "s2": null,
    "vis": null,
    "evals": [],
    "caps": [],
    "genres": []
  },
  "deepseekv41flash1017": {
    "name": "DeepSeek-V4.1-Flash-1017",
    "agent": "DeepSeek Harness",
    "logo": "./assets/models/logo-deepseek.png",
    "rank": 8,
    "overall": 37.0,
    "raw": 35.7,
    "pass": 307,
    "fail": 134,
    "unk": 139,
    "decPct": 76.0,
    "theta": "+0.901",
    "ci": null,
    "s1": null,
    "s2": null,
    "vis": null,
    "evals": [],
    "caps": [],
    "genres": []
  },
  "glm53": {
    "name": "GLM-5.3",
    "agent": "ZCode",
    "logo": "./assets/models/logo-glm.png",
    "rank": 9,
    "overall": 34.4,
    "raw": 32.8,
    "pass": 278,
    "fail": 152,
    "unk": 150,
    "decPct": 74.1,
    "theta": "+0.631",
    "ci": null,
    "s1": null,
    "s2": null,
    "vis": null,
    "evals": [],
    "caps": [],
    "genres": []
  },
  "deepseekv4flashvision": {
    "name": "DeepSeek-V4-Flash-Vision-Exp",
    "agent": "DeepSeek Harness",
    "logo": "./assets/models/logo-deepseek.png",
    "rank": 10,
    "overall": 33.3,
    "raw": 31.5,
    "pass": 233,
    "fail": 169,
    "unk": 178,
    "decPct": 69.3,
    "theta": "+0.330",
    "ci": null,
    "s1": null,
    "s2": null,
    "vis": null,
    "evals": [],
    "caps": [],
    "genres": []
  },
  "qwen3.8-max-0902": {
    "name": "Qwen3.8-Max-0902",
    "agent": "Qoder Cli",
    "logo": "./assets/models/logo-qwen.png",
    "rank": 11,
    "overall": 33.2,
    "raw": 30.6,
    "pass": 282,
    "fail": 164,
    "unk": 134,
    "decPct": 76.9,
    "theta": "+0.541",
    "ci": null,
    "s1": null,
    "s2": null,
    "vis": null,
    "evals": [],
    "caps": [],
    "genres": []
  },
  "hy4": {
    "name": "Hy4",
    "agent": "WorkBuddy",
    "logo": "./assets/models/logo-tencent.png",
    "rank": 13,
    "overall": 32.7,
    "raw": 31.1,
    "pass": 287,
    "fail": 186,
    "unk": 107,
    "decPct": 81.6,
    "theta": "+0.438",
    "ci": null,
    "s1": null,
    "s2": null,
    "vis": null,
    "evals": [],
    "caps": [],
    "genres": []
  },
  "step5": {
    "name": "Step 5",
    "agent": "Step Code",
    "logo": "./assets/models/logo-stepfun.png",
    "rank": 14,
    "overall": 31.1,
    "raw": 27.1,
    "pass": 283,
    "fail": 160,
    "unk": 137,
    "decPct": 76.4,
    "theta": "+0.592",
    "ci": null,
    "s1": null,
    "s2": null,
    "vis": null,
    "evals": [],
    "caps": [],
    "genres": []
  },
  "mimov2.6": {
    "name": "MiMo-V2.6",
    "agent": "MiMo Desktop",
    "logo": "./assets/models/logo-mimo.png",
    "rank": 15,
    "overall": 29.4,
    "raw": 28.6,
    "pass": 240,
    "fail": 225,
    "unk": 115,
    "decPct": 80.2,
    "theta": "-0.023",
    "ci": null,
    "s1": null,
    "s2": null,
    "vis": null,
    "evals": [],
    "caps": [],
    "genres": []
  },
  "gemini3.8": {
    "name": "Gemini 3.8 Flash",
    "agent": "Gemini Cli",
    "logo": "./assets/models/logo-google.png",
    "rank": 16,
    "overall": 29.2,
    "raw": 27.8,
    "pass": 173,
    "fail": 149,
    "unk": 110,
    "decPct": 74.5,
    "theta": "+0.001",
    "coverage": 51,
    "ci": null,
    "s1": null,
    "s2": null,
    "vis": null,
    "evals": [],
    "caps": [],
    "genres": []
  },
  "step5preview_hybrid_37old_28new": {
    "name": "Step 5 Preview",
    "agent": "OpenCode",
    "logo": "./assets/models/logo-stepfun.png",
    "rank": 19,
    "overall": 28.2,
    "raw": 27.6,
    "pass": 215,
    "fail": 215,
    "unk": 150,
    "decPct": 74.1,
    "theta": "-0.146",
    "caliber": "hybrid_v3.1",
    "ci": null,
    "s1": null,
    "s2": null,
    "vis": null,
    "evals": [],
    "caps": [],
    "genres": []
  },
  "longcat": {
    "name": "LongCat-2.5",
    "agent": "Claude Code",
    "logo": "./assets/models/logo-longcat.png",
    "rank": 21,
    "overall": 25.6,
    "raw": 24.8,
    "pass": 150,
    "fail": 150,
    "unk": 47,
    "decPct": 86.5,
    "theta": "-0.103",
    "coverage": 40,
    "ci": null,
    "s1": null,
    "s2": null,
    "vis": null,
    "evals": [],
    "caps": [],
    "genres": []
  },
  "qwen3.8-max": {
    "name": "Qwen3.8-Max",
    "agent": "Qoder Cli",
    "logo": "./assets/models/logo-qwen.png",
    "rank": 25,
    "overall": 16.1,
    "raw": 17.6,
    "pass": 112,
    "fail": 302,
    "unk": 95,
    "decPct": 81.3,
    "theta": "-1.406",
    "coverage": 58,
    "ci": null,
    "s1": null,
    "s2": null,
    "vis": null,
    "evals": [],
    "caps": [],
    "genres": []
  },
};

function initModelDetailDialog() {
  const dialog = document.getElementById("model-detail-dialog");
  const markEl = document.getElementById("model-detail-mark");
  const titleEl = document.getElementById("model-detail-title");
  const metaEl = document.getElementById("model-detail-meta");
  const bodyEl = document.getElementById("model-detail-body");
  const closeBtn = document.getElementById("model-detail-close");
  if (!dialog || !bodyEl) return;

  function renderBars(items, isZh) {
    return items.map(it => `
      <div class="md-bar-row">
        <div class="md-bar-head">
          <span>${isZh ? it.zh : it.en}</span>
          <span class="md-bar-val">${it.score.toFixed(1)}% <span class="md-bar-rank">#${it.rank}</span></span>
        </div>
        <div class="md-bar-track"><span style="width:${Math.min(100, Math.max(0, it.score))}%"></span></div>
      </div>
    `).join("");
  }

  function openModel(id) {
    const m = MODEL_DETAILS[id];
    if (!m) return;
    const isZh = document.documentElement.lang === "zh-CN";
    markEl.innerHTML = `<img class="board-logo" src="${m.logo}" alt="${m.name}" width="22" height="22" />`;
    titleEl.textContent = m.name;
    const coverageText = m.coverage ? ` · ${m.coverage}/65 tasks` : "";
    const caliberText = m.caliber
      ? (isZh ? " · 混合口径（旧 37 题 + 新 28 题）" : " · Hybrid (37 old + 28 new)")
      : "";
    metaEl.textContent = isZh
      ? `${m.agent} · HardBench-Core v3.1 · #${m.rank}${coverageText}${caliberText}`
      : `${m.agent} · HardBench-Core v3.1 · Rank #${m.rank}${coverageText}${caliberText}`;

    const caps = Array.isArray(m.caps) ? m.caps : [];
    const evals = Array.isArray(m.evals) ? m.evals : [];
    const genres = Array.isArray(m.genres) ? m.genres : [];
    const hasVis = !!m.vis;
    const dualTrackHtml = (m.s1 && m.s2) ? `
      <div class="md-bar-row">
        <div class="md-bar-head"><span>${isZh ? "Stage-1 运行时轨" : "Stage-1 Runtime"}</span><span class="md-bar-val">${m.s1.score.toFixed(1)}% <span class="md-bar-rank">#${m.s1.rank}</span></span></div>
        <div class="md-bar-track"><span style="width:${m.s1.score}%"></span></div>
      </div>
      <div class="md-bar-row">
        <div class="md-bar-head"><span>${isZh ? "Stage-2 源码解锁轨" : "Stage-2 Source Unlock"}</span><span class="md-bar-val">${m.s2.score.toFixed(1)}% <span class="md-bar-rank">#${m.s2.rank}</span></span></div>
        <div class="md-bar-track"><span style="width:${m.s2.score}%"></span></div>
      </div>` : "";
    const fourthCard = m.ci
      ? `<div class="md-stat-card"><div class="md-stat-val" style="font-size:15px;padding-top:3px">${m.ci}</div><div class="md-stat-lbl">${isZh ? "95% 置信区间" : "95% Bootstrap CI"}</div></div>`
      : `<div class="md-stat-card"><div class="md-stat-val" style="font-size:15px;padding-top:3px">θ ${m.theta ?? "—"}</div><div class="md-stat-lbl">IRT Ability θ</div></div>`;
    const capsHtml = caps.length ? `
      <div>
        <h4 class="md-section-title">${isZh ? "5 大能力维度 (Dim-IRT)" : "5 Capability Dimensions (Dim-IRT)"}</h4>
        <div class="md-bars-grid">${renderBars(caps, isZh)}</div>
      </div>` : "";
    const bucketsHtml = (evals.length || hasVis) ? `
      <div class="md-split-grid">
        ${evals.length ? `<div class="md-box">
          <h4 class="md-section-title">${isZh ? "评估方式分桶" : "Evaluation Buckets"}</h4>
          <div style="display:grid;gap:10px">${renderBars(evals, isZh)}</div>
        </div>` : ""}
        ${hasVis ? `<div class="md-box">
          <h4 class="md-section-title">${isZh ? "Hidden / Public 泛化" : "Hidden / Public Split"}</h4>
          <div style="display:grid;gap:10px">
            <div class="md-bar-row">
              <div class="md-bar-head"><span>Hidden (H*, N=333)</span><span class="md-bar-val">${m.vis.hidden.toFixed(1)}% <span class="md-bar-rank">#${m.vis.hiddenRk}</span></span></div>
              <div class="md-bar-track"><span style="width:${m.vis.hidden}%"></span></div>
            </div>
            <div class="md-bar-row">
              <div class="md-bar-head"><span>Public (C*, N=247)</span><span class="md-bar-val">${m.vis.pub.toFixed(1)}% <span class="md-bar-rank">#${m.vis.pubRk}</span></span></div>
              <div class="md-bar-track"><span style="width:${m.vis.pub}%"></span></div>
            </div>
            ${dualTrackHtml}
          </div>
        </div>` : ""}
      </div>` : "";
    const genresHtml = genres.length ? `
      <div>
        <h4 class="md-section-title">${isZh ? "9 大官方游戏类型得分" : "9 Official Game Genres"}</h4>
        <div class="md-bars-grid">${renderBars(genres, isZh)}</div>
      </div>` : "";
    const missingHtml = (!caps.length && !evals.length && !hasVis && !genres.length)
      ? `<p style="margin:0;color:var(--muted);font-size:13px;line-height:1.6;">${isZh ? "本次 2026-12-14 汇总仅发布总分、判定统计、覆盖率与能力估计；分维度与品类画像尚未发布。" : "The 2026-12-14 summary publishes overall score, decision counts, coverage and ability estimates; dimensional and genre profiles are not yet published."}</p>`
      : "";

    bodyEl.innerHTML = `
      <div class="md-summary-grid">
        <div class="md-stat-card"><div class="md-stat-val is-accent">${m.overall.toFixed(1)}%</div><div class="md-stat-lbl">${isZh ? "v3.1 正式总分" : "v3.1 Official Score"}</div></div>
        <div class="md-stat-card"><div class="md-stat-val">${m.raw.toFixed(1)}%</div><div class="md-stat-lbl">${isZh ? "Raw DW2 实测" : "Raw DW2"}</div></div>
        <div class="md-stat-card"><div class="md-stat-val">${m.decPct.toFixed(1)}%</div><div class="md-stat-lbl">${isZh ? `已判定 (${m.pass}P / ${m.fail}F)` : `Decided (${m.pass}P / ${m.fail}F)`}</div></div>
        ${fourthCard}
      </div>
      ${capsHtml}
      ${bucketsHtml}
      ${genresHtml}
      ${missingHtml}
    `;
    dialog.showModal();
  }

  document.addEventListener("click", e => {
    const trigger = e.target.closest("[data-open-model]");
    if (trigger) openModel(trigger.dataset.openModel);
  });
  closeBtn?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", e => {
    if (e.target === dialog) dialog.close();
  });
}

function renderBarChart(sortKey = "overall") {
  const container = document.getElementById("aa-bar-chart");
  const metricEl = document.getElementById("board-chart-metric");
  const table = document.querySelector("#leaderboard .board-table");
  if (!container || !table) return;

  const activeBtn = table.querySelector(`.board-sort-btn[data-sort-key="${sortKey}"] span[data-i18n]`);
  if (metricEl && activeBtn) metricEl.textContent = activeBtn.textContent;

  const items = Array.from(table.querySelectorAll("tbody tr.board-row")).map(row => ({
    id: row.dataset.modelId,
    vendor: row.dataset.vendor,
    name: row.querySelector(".board-name")?.childNodes[0]?.textContent?.trim() || row.dataset.modelId,
    logo: row.querySelector(".board-logo")?.getAttribute("src") || "",
    score: parseFloat(row.dataset[sortKey] || "0"),
  }));

  items.sort((a, b) => b.score - a.score);
  const maxScale = Math.max(70, Math.ceil(Math.max(...items.map(i => i.score)) / 10) * 10);

  const gridHtml = `
    <div class="aa-gridlines" aria-hidden="true">
      <span class="aa-gridline"></span>
      <span class="aa-gridline"></span>
      <span class="aa-gridline"></span>
      <span class="aa-gridline"></span>
      <span class="aa-gridline"></span>
    </div>
  `;

  const colsHtml = items.map(item => {
    const pct = Math.max(8, (item.score / maxScale) * 100);
    return `
      <div class="aa-col" data-vendor="${item.vendor}" role="listitem">
        <div class="aa-bar-area">
          <button
            type="button"
            class="aa-bar"
            data-open-model="${item.id}"
            style="height:${pct.toFixed(1)}%"
            aria-label="${item.name}: ${item.score.toFixed(1)}%"
          >${item.score.toFixed(1)}</button>
        </div>
        <div class="aa-axis-meta">
          <span class="aa-logo-chip"><img src="${item.logo}" alt="" width="16" height="16" loading="lazy" /></span>
          <span class="aa-label-wrap"><span class="aa-model-label">${item.name}</span></span>
        </div>
      </div>
    `;
  }).join("");

  container.innerHTML = gridHtml + colsHtml;
}

document.addEventListener("DOMContentLoaded", () => {
  initHero3D();
  initSortableBoard();
  renderBarChart("overall");
  initModelDetailDialog();
});
