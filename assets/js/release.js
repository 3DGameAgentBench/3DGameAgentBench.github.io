// Keep the published table usable without a network request or client-side rendering.
const board = document.querySelector(".release-page .board-wrap");
const table = board.querySelector("table");
const body = table.tBodies[0];
const buttons = [...table.querySelectorAll(".board-sort-btn")];
const suites = [...board.querySelectorAll("[data-suite-choice]")];
const chart = document.getElementById("aa-bar-chart");
const label = document.getElementById("board-chart-metric");
const entries = [...body.rows].map((row, index) => ({
  row, index,
  scores: [...row.cells].slice(2).map(cell => Number(cell.textContent)),
  link: row.querySelector("a"),
  name: row.querySelector(".board-name").textContent,
}));

function drawChart(sorted, column) {
  const max = Math.ceil(sorted[0].scores[column] / 10) * 10;
  const bars = sorted.map(({ row, link, name, scores }) => {
    const item = document.createElement("div");
    item.className = "aa-col";
    item.dataset.vendor = row.dataset.vendor;
    item.setAttribute("role", "listitem");
    const anchor = document.createElement("a");
    anchor.className = "plot-link";
    anchor.href = link.href;
    anchor.setAttribute("aria-label", name + " · " + scores[column].toFixed(2) + "%");
    const field = document.createElement("span");
    field.className = "aa-bar-area";
    const bar = document.createElement("span");
    bar.className = "aa-bar";
    bar.style.height = (100 * scores[column] / max) + "%";
    const value = document.createElement("span");
    value.textContent = scores[column].toFixed(2);
    bar.append(value);
    field.append(bar);
    const logo = row.querySelector(".board-mark").cloneNode(true);
    const title = document.createElement("span");
    title.className = "plot-label";
    title.textContent = name;
    anchor.append(field, logo, title);
    item.append(anchor);
    return item;
  });
  chart.style.setProperty("--models", String(entries.length));
  chart.replaceChildren(...bars);
  chart.parentElement.scrollLeft = 0;
  label.textContent = buttons[column].getAttribute("aria-label");
}

function sortBoard(column) {
  const group = buttons[column].closest("th").className;
  board.dataset.suite = group;
  suites.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.suiteChoice === group)));
  // Always break displayed ties in paper order, even after sorting by another metric.
  const sorted = [...entries].sort((a,b) => b.scores[column] - a.scores[column] || a.index - b.index);
  sorted.forEach(({row}, i) => {
    row.cells[0].textContent = String(i + 1).padStart(2, "0");
    row.classList.toggle("board-leader", i === 0);
    body.appendChild(row);
  });
  buttons.forEach((button,i) => {
    button.setAttribute("aria-pressed", String(i === column));
    button.closest("th").setAttribute("aria-sort", i === column ? "descending" : "none");
  });
  drawChart(sorted, column);
}

buttons.forEach((button,i) => button.addEventListener("click", () => sortBoard(i)));
suites.forEach(button => button.addEventListener("click", () => {
  sortBoard(buttons.findIndex(btn => btn.closest("th").classList.contains(button.dataset.suiteChoice)));
}));
board.classList.add("interactive");
drawChart(entries, 0);
