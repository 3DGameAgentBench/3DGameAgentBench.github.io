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
          <a
            class="aa-bar"
            href="./models/${item.id}/"
            style="height:${pct.toFixed(1)}%"
            aria-label="${item.name}: ${item.score.toFixed(1)}%"
          >${item.score.toFixed(1)}</a>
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
  if (document.body.classList.contains('release-page')) return;
  initSortableBoard();
  renderBarChart("overall");
});
