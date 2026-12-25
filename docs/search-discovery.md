# Search discovery

The canonical site is [3DGameAgentBench](https://3dgameagentbench.github.io/). The homepage presents 1.0. Preview retains its own leaderboard and model pages.

| Site path | Content |
| --- | --- |
| `/` | 1.0, including the static leaderboard at `#leaderboard` and evaluation method at `#figures` |
| `/v1/<slug>/` | One 1.0 profile per model in `assets/data/leaderboard-1.0.json`. Use the lowercase model name, preserving dots and hyphens. |
| `/preview.html` | Archived HardBench-Core v3.1 results and links to the Preview profiles |
| `/models/<id>/` | One Preview profile per entry in `assets/data/model-details.json` |
| `/team.html` | Shared team page |

The sitemap lists each canonical page once. A model evaluated in both versions has two distinct URLs because the scoring protocols differ. Fragments, JSON files and `index.html` aliases have no separate sitemap entries. Leave out `lastmod` unless accurate per-page dates are available.

## Refresh and verify

Page titles, descriptions and canonical links live in the HTML. When updating 1.0 results, regenerate the table and profiles with `python3 scripts/build-release.py`. When updating Preview, regenerate its profiles with `python3 scripts/generate_model_pages.py`. Run both commands below from the repository root after changing page paths or leaderboard data.

```bash
npm run build:discovery
npm run check:discovery
```

The build reads the 1.0 results from `assets/data/leaderboard-1.0.json` and the archived profile list from `assets/data/model-details.json`. It writes only these files.

- [sitemap.xml](../sitemap.xml) lists the canonical pages in the table above.
- [robots.txt](../robots.txt) allows crawling and points to the sitemap.
- [llms.txt](../llms.txt) links to both leaderboards and their data sources, each 1.0 profile, the evaluation method and the team. It distinguishes the two scoring protocols.

The check reads the generated files without changing them. It compares them with the expected output, checks each listed page for a single matching canonical URL and verifies the linked section IDs. Review changes to model names, scores and descriptions against the relevant version separately.

After deployment, check that each sitemap URL and both JSON links return HTTP 200. Verify that each leaderboard opens the corresponding version’s model pages and that their return links lead back to the same leaderboard. These local and HTTP checks do not establish search index coverage.

## References

- [Google guidance on canonical URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
- [Google guidance on sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [OpenAI crawler documentation](https://developers.openai.com/api/docs/bots)
