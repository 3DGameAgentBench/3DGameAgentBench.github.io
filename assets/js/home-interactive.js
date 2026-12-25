function initHeroVideo() {
  const video = document.querySelector(".hero-visual video");
  const play = document.querySelector(".hero-video-play");
  if (!video || !play || !video.paused || video.currentTime > 0) return;

  // Keep native controls available if scripts are disabled or playback is blocked.
  video.controls = false;
  play.hidden = false;
  play.addEventListener("click", () => {
    play.hidden = true;
    video.controls = true;
    video.focus({ preventScroll: true });
    video.play().catch(() => {
      // The native player remains visible for retries.
      if (video.error) video.load();
    });
  }, { once: true });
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
  initHeroVideo();
  if (document.body.classList.contains('release-page')) return;
  initSortableBoard();
  renderBarChart("overall");
});
