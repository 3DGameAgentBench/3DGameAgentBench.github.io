"""Render the 1.0 leaderboard as static HTML. Run with --check to verify the published data."""
import argparse
import json
import re
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "assets/data/leaderboard-1.0.json"
INDEX = ROOT / "index.html"
METRICS = ("overall", "atom", "game", "earlierModule", "earlierAtom", "finalModule", "finalAtom")
SUBSYSTEMS = ("core", "physics", "controls", "rendering", "ui")
VENDORS = {"GPT": "openai", "Claude": "claude", "Gemini": "google", "DeepSeek": "deepseek",
           "Hy": "tencent", "MiniMax": "minimax", "LongCat": "longcat", "Step": "stepfun",
           "Kimi": "kimi", "GLM": "glm", "Qwen": "qwen", "MiMo": "mimo"}
HARNESS_LABELS = {
    "Codex": "Codex Cli",
    "Kimi CLI": "Kimi Cli",
    "MiniMax CLI": "MiniMax Code Cli",
    "MiMo CLI": "Mimo Desktop",
    "Qoder CLI": "Qoder Cli",
}


def paper_rows(tex, label):
    table = tex.split(r"\label{tab:" + label + "}", 1)[1].split(r"\midrule", 1)[1].split(r"\bottomrule", 1)[0]
    for line in table.splitlines():
        if "&" in line:
            line = re.sub(r"\\(?:textbf|underline|textit)\{([^{}]+)\}", r"\1", line)
            yield [field.strip() for field in line.strip().rstrip("\\").split("&")]


def from_paper(path):
    tex = path.read_text()
    *records, average = paper_rows(tex, "main")
    assert average[0].endswith("Average")
    profiles = list(paper_rows(tex, "app_breakdown"))
    assert len(records) == len(profiles)
    models = []
    for record, breakdown in zip(records, profiles):
        name, harness, *scores = record
        harness = HARNESS_LABELS.get(harness, harness)
        assert len(scores) == len(METRICS)
        assert len(breakdown) == 10 and name == breakdown[0] and scores[0] == breakdown[6], name
        vendor = next(v for prefix, v in VENDORS.items() if name.startswith(prefix))
        models.append(dict(model=name, harness=harness, vendor=vendor,
                           scores=dict(zip(METRICS, map(float, scores))),
                           judgeModule=dict(zip(("step5","terra","deepseek"), map(float, breakdown[7:]))),
                           subsystemAtomPass=dict(zip(SUBSYSTEMS, map(float, breakdown[1:6])))))
    # Use printed averages. They may differ from means of the rounded table cells.
    return dict(version="1.0", games=65, requests=529, tests=dict(overall=1071, earlier=491, final=580),
                models=models, average=dict(zip(METRICS, map(float, average[2:]))))


def render(data):
    models = data["models"]
    assert len(models) == len({m["model"] for m in models}) == 25
    assert models == sorted(models, key=lambda m: -m["scores"]["overall"])
    places = {key: sorted({m["scores"][key] for m in models}, reverse=True)[:2] for key in METRICS}
    lines = ["            <tbody>"]
    for rank, m in enumerate(models, 1):
        vendor = m["vendor"]
        logo, = (ROOT / "assets/models").glob("logo-" + vendor + ".*")
        scores = m["scores"]
        assert all(0 <= value <= 100 for value in [*scores.values(), *m["subsystemAtomPass"].values()])
        slug = m["model"].lower()
        assert re.fullmatch(r"[a-z0-9.-]+", slug)
        leader = " board-leader" if rank == 1 else ""
        lines.extend([
            f'              <tr class="board-row{leader}" data-vendor="{vendor}">',
            f'                <td class="board-rank">{rank:02}</td>',
            f'                <th scope="row"><a class="board-model-btn" href="./v1/{slug}/">',
            f'                  <span class="board-mark"><img class="board-logo" src="./assets/models/{logo.name}" alt="" width="22" height="22" loading="lazy" /></span>',
            f'                  <span class="board-name">{escape(m["model"])}</span>',
            f'                  <span class="board-id-badge">{escape(m["harness"])}</span>',
            '                </a></th>',
        ])
        for i, key in enumerate(METRICS):
            best, second = places[key]
            value = scores[key]
            classes = ["overall" if i < 3 else "earlier" if i < 5 else "final"]
            if value == best:
                classes.append("best")
            elif value == second:
                classes.append("second")
            cell = f"{value:.2f}"
            if i == 0:
                classes.append("board-overall")
                cell = (f'<span class="board-meter"><span class="board-score">{cell}</span>'
                        f'<span class="board-track" aria-hidden="true"><span style="width:{cell}%"></span></span></span>')
            lines.append(f'                <td class="{" ".join(classes)}">{cell}</td>')
        lines.append('              </tr>')
    lines.extend(['            </tbody>', '            <tfoot><tr>',
                  '              <th scope="row" colspan="2" data-i18n="v.average">Average</th>'])
    for key in METRICS:
        group = "earlier" if key.startswith("earlier") else "final" if key.startswith("final") else "overall"
        lines.append(f'              <td class="{group}">{data["average"][key]:.2f}</td>')
    lines.append('            </tr></tfoot>')
    return "\n".join(lines)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--paper", type=Path, help="Import the main and subsystem tables from main.tex")
    p.add_argument("--check", action="store_true")
    args = p.parse_args()
    data = from_paper(args.paper) if args.paper else json.loads(DATA.read_text())
    from release_profiles import render_profiles
    rows = render(data)
    render_profiles(data, args.check)
    start, end = "<!-- leaderboard:begin -->", "<!-- leaderboard:end -->"
    html = INDEX.read_text()
    before, rest = html.split(start)
    _, after = rest.split(end)
    output = before + start + "\n" + rows + "\n            " + end + after
    if args.check:
        assert data == json.loads(DATA.read_text()), "Run the import again"
        assert output == html, "Leaderboard out of sync with JSON"
    else:
        if args.paper:
            DATA.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")
        INDEX.write_text(output)
    print("Verified 25 models, 7 main metrics, 5 subsystem scores and the paper averages.")
