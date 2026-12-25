import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const origin = 'https://3dgameagentbench.github.io/';
const check = process.argv.includes('--check');
const read = file => readFileSync(new URL(file, root), 'utf8');

const leaderboard = 'assets/data/leaderboard-1.0.json';
const profiles = 'assets/data/model-details.json';
const { version, games, requests, tests, models } = JSON.parse(read(leaderboard));
if (version !== '1.0' || !Array.isArray(models) || !models.length || tests.earlier + tests.final !== tests.overall) {
  throw new Error(`Invalid 1.0 leaderboard in ${leaderboard}`);
}

// Keep each version's profile URLs separate, including models present in both.
const release = models.map(({ model, harness }) => ({
  model, harness, path: `v1/${encodeURIComponent(model.toLowerCase())}/`,
}));
const preview = Object.entries(JSON.parse(read(profiles))).sort(([, a], [, b]) => a.rank - b.rank);
const pages = new Map([
  ['', ['leaderboard', 'figures']],
  ['team.html', []],
  ...release.map(({ path }) => [path, []]),
  ['preview.html', ['leaderboard']],
  ...preview.map(([id]) => [`models/${encodeURIComponent(id)}/`, []]),
]);
if (pages.size !== 3 + release.length + preview.length) throw new Error('Duplicate model URL');
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...pages.keys()].map(path => `  <url><loc>${origin}${path}</loc></url>`).join('\n')}
</urlset>
`;

const llms = `# 3DGameAgentBench

> 3DGameAgentBench evaluates how coding agents adapt to changing requirements in ${games} browser-based 3D games. The benchmark spans ${requests} user requests, with 5–11 turns per game.

## 1.0

The leaderboard ranks ${models.length} model–harness configurations by Overall Module Score. Each configuration delivered ${games} games. The ${tests.overall.toLocaleString('en-US')} tests cover 443 functional modules.

The Earlier-Turn suite checks requirements still in force across 61 games (${tests.earlier} tests). The Final-Turn suite covers all ${games} games (${tests.final} tests, including hidden checks). Overall and both suites are fitted separately on the delivered games. Replays of intermediate builds do not affect the rankings.

- [3DGameAgentBench 1.0](${origin}) — Evaluating Coding Agents under Changing Game Requirements.
- [Leaderboard](${origin}#leaderboard) — Overall, Earlier-Turn and Final-Turn results.
- [Leaderboard data](${origin}${leaderboard}) — Machine-readable 1.0 results.
- [Evaluation method](${origin}#figures) — A gameplay test in Expedition Survival.

## 1.0 model profiles

${release.map(({ model, harness, path }) => `- [${model}](${origin}${path}) — ${harness}`).join('\n')}

## Preview archive

- [Preview leaderboard](${origin}preview.html#leaderboard) — HardBench-Core v3.1 used a different scoring protocol. Its scores are not directly comparable with 1.0.
- [Preview model data](${origin}${profiles}) — All ${preview.length} profiles under /models/ belong to Preview.

## Team and contact

- [Team](${origin}team.html) — The shared author list and affiliations for both versions.
- [Contact](mailto:xyh920691910@outlook.com)
`;

const outputs = new Map([
  ['robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${origin}sitemap.xml\n`],
  ['sitemap.xml', sitemap],
  ['llms.txt', llms],
]);

if (check) {
  // HTML is maintained in the pages themselves. Check the destinations without rewriting them.
  for (const [path, anchors] of pages) {
    const file = path === '' || path.endsWith('/') ? `${path}index.html` : path;
    const html = read(file);
    const canonicals = html.match(/<link\b[^>]*\brel=["']canonical["'][^>]*>/gi) ?? [];
    const href = canonicals[0]?.match(/\bhref=["']([^"']+)["']/i)?.[1];
    if (canonicals.length !== 1 || href !== origin + path) {
      throw new Error(`Expected one canonical link to ${origin}${path} in ${file}`);
    }
    for (const anchor of anchors) {
      if (!html.includes(`id="${anchor}"`)) throw new Error(`Missing target ${file}#${anchor}`);
    }
  }
}

for (const [file, content] of outputs) {
  if (!check) {
    writeFileSync(new URL(file, root), content);
  } else if (read(file) !== content) {
    console.error(`Out of date: ${file}. Run npm run build:discovery.`);
    process.exitCode = 1;
  }
}
if (!process.exitCode) {
  console.log(`${check ? 'Verified' : 'Generated'} sitemap (${pages.size} pages), robots.txt and llms.txt.`);
}
