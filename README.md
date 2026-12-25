# 3DGameAgentBench website

[3DGameAgentBench 1.0](https://3dgameagentbench.github.io/) evaluates how coding agents handle changing requirements across 65 browser-based 3D games. For each game, agents edit the same Three.js workspace over 5–11 turns. The benchmark contains 529 user requests in total.

## Results

The [1.0 leaderboard](https://3dgameagentbench.github.io/#leaderboard) ranks 25 model–harness configurations by Overall Module Score. Select a model to open its dedicated page under `v1/` or use the [1.0 JSON data](assets/data/leaderboard-1.0.json).

The 1,071 tests span 443 functional modules. The Earlier-Turn suite checks requirements still in force across 61 games (491 tests). The Final-Turn suite covers all 65 games (580 tests, including hidden checks). Overall and both suites are fitted separately on the delivered games.

- The [evaluation method](https://3dgameagentbench.github.io/#figures) illustrates a gameplay test in *Expedition Survival*. Only the delivered games count toward the rankings.
- [Preview](https://3dgameagentbench.github.io/preview.html) preserves the HardBench-Core v3.1 results, [profile data](assets/data/model-details.json) and 25 standalone pages under `models/`. The scoring protocol differs from 1.0, so scores are not directly comparable across versions.
- [Team](https://3dgameagentbench.github.io/team.html) lists all 93 authors and their affiliations in byline order. Both versions share this page.

## Run locally

Serve the repository root with a static server. No build step is required.

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [1.0](http://127.0.0.1:8000/), [Preview](http://127.0.0.1:8000/preview.html) or [Team](http://127.0.0.1:8000/team.html). The bundled Node.js server also runs with `npm run dev` on [port 4317](http://127.0.0.1:4317/).

## Maintain the site

- Run `python3 scripts/build-release.py` to render the 1.0 leaderboard in `index.html` and the `v1/` model pages. The script reads `assets/data/leaderboard-1.0.json` and uses `assets/data/model-details-1.0.json` for profile breakdowns. Add `--check` to verify the generated pages without changing them. To import updated paper tables, pass `--paper path/to/main.tex`.
- `preview.html` and `models/` contain the archived results. `scripts/generate_model_pages.py` generates the standalone profiles from `assets/data/model-details.json`.
- `styles.css`, `assets/css/` and `assets/js/` provide styling, theme controls, English and Chinese text, and interactive components. Logos and emblems live in `assets/brand/`, `assets/models/` and `assets/authors/`.
- Run `npm run build:discovery` to regenerate `sitemap.xml`, `robots.txt` and `llms.txt`. Run `npm run check:discovery` to verify them and their page targets. See the [discovery guide](docs/search-discovery.md).

## Contact

[xyh920691910@outlook.com](mailto:xyh920691910@outlook.com)

## Verify the release

Run `npm run test:release` to check the static tables and profiles, score totals, archive links and sitemap. With a copy of the paper, run `python3 -B scripts/build-release.py --check --paper path/to/main.tex` to also verify the main and subsystem tables.

The [supplemental profile data](assets/data/model-details-1.0.json) contains aggregates for the same 25 models as the paper. The values use a joint 1PL-IRT fit on adjudicated verdicts, with regularization 0.5. The score intervals use 1,000 paired resamples of 65 games with replacement, refitting on each sample (seed 42). Genre scores average the fitted module probabilities within each genre. Test-type and explicit/implicit breakdowns average individual test outcomes, substituting fitted probabilities for unresolved tests. Update these aggregates together with the leaderboard whenever the evaluation changes.
