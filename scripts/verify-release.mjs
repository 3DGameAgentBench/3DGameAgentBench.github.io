import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const json = path => JSON.parse(read(path));
const { models, tests, average } = json('assets/data/leaderboard-1.0.json');
const profiles = json('assets/data/model-details-1.0.json');
const archive = json('assets/data/model-details.json');
const home = read('index.html');
const preview = read('preview.html');
const team = read('team.html');
const sum = values => values.reduce((a, b) => a + b, 0);
const values = group => Object.values(group);
const released = models.map(m => m.model.toLowerCase());
assert.equal(models.length, 25);
assert.equal(new Set(released).size, 25);
assert.equal(values(profiles).length, 25);
assert.equal(values(archive).length, 25);
assert.deepEqual(tests, {overall: 1071, earlier: 491, final: 580});
assert.deepEqual([...home.matchAll(/href="\.\/v1\/([^/]+)\/"/g)].map(m => m[1]), released);
assert.doesNotMatch(home, /download-results|v\.download|IRT-DW2|HardBench-Core|href="\.\/models\//);
assert.match(home, /href="\.\/" aria-current="page">1\.0/);
assert.match(preview, /href="\.\/preview.html" aria-current="page">Preview/);
assert.equal((team.match(/<dt>/g) || []).length, 93);
assert.doesNotMatch(team, /class="version-switch"/);
for (const page of [home, preview]) assert.match(page, /href="\.\/team.html"/);
assert.equal((team.match(/<sup class="core-mark"[^>]*>\*<\/sup>/g) || []).length, 15);
assert.match(team, /data-i18n="team.coreCount">17 members/);
assert.match(team, /data-i18n="team.authorCount">75 authors/);
const paper = 'href="https://arxiv.org/pdf/2612.41291"';
const repository = 'href="https://github.com/suyoumo/3DGameAgentBench" target="_blank" rel="noopener noreferrer"';
const hfPaper = 'href="https://huggingface.co/papers/2612.41291" target="_blank" rel="noopener noreferrer"';
assert.match(read('assets/brand/huggingface.svg'), /<svg\b/);
for (const page of [home, preview, team]) {
  assert.doesNotMatch(page, /data-coming-soon|comingSoon\.github/);
  assert.ok(page.includes('<a class="header-icon-link nav-github" ' + repository));
  assert.ok(page.includes('<a class="header-icon-link nav-hf" ' + hfPaper));
  assert.equal(page.split(hfPaper).length - 1, page === team ? 1 : 2);
  assert.ok(page.includes('<a class="footer-link-btn" ' + repository));
  assert.ok(page.includes('class="header-icon-link nav-paper" ' + paper));
  assert.ok(page.indexOf('class="header-icon-link nav-paper"') < page.indexOf('class="header-icon-link nav-github"'));
  if (page !== team) {
    const actions = page.match(/<div class="hero-actions">([\s\S]*?)<\/div>/)[1];
    assert.deepEqual([...actions.matchAll(/data-i18n="hero\.(\w+)"/g)].map(m => m[1]),
      ['leaderboard', 'play', 'paper', 'github']);
    assert.ok(actions.includes('<a class="button button-secondary" ' + paper));
    assert.ok(actions.includes('<a class="button button-secondary hero-browse-link" ' + repository));
    assert.ok(actions.includes('<a class="button button-secondary hero-hf" ' + hfPaper));
    assert.ok(actions.indexOf(repository) < actions.indexOf(hfPaper));
    assert.match(actions, /<use href="#i-paper" \/><\/svg><span data-i18n="hero.paper">Paper<\/span><\/a>/);
  }
}
const film = 'assets/video/3DGameAgentBench_v2_90s_1080p60.mp4';
const filmBytes = statSync(new URL(film, root)).size;
assert.ok(filmBytes > 0 && filmBytes < 100 * 1024 * 1024);
assert.ok(statSync(new URL('assets/video/overview.webp', root)).size > 0);
for (const page of [home, preview]) {
  const video = page.match(/<video\b[^>]*>/)?.[0];
  assert.ok(video?.includes('src="./' + film + '"'));
  assert.match(video, /poster="\.\/assets\/video\/overview\.webp"/);
  assert.match(video, /preload="none"/);
  assert.match(video, /\bcontrols\b/);
  assert.match(video, /\bplaysinline\b/);
  assert.doesNotMatch(video, /\bautoplay\b/);
  assert.doesNotMatch(page, /hero-3d-canvas/);
  for (const lang of ['en', 'zh']) {
    const path = 'assets/video/overview.' + lang + '.vtt';
    assert.ok(page.includes('src="./' + path + '"'));
    assert.match(read(path), /^WEBVTT\s+00:00:/);
  }
}
const oldIds = [...preview.matchAll(/class="board-model-btn" href="\.\/models\/([^/]+)\/"/g)].map(m => m[1]);
assert.deepEqual(oldIds.sort(), Object.keys(archive).sort());
for (const id of oldIds) assert.match(read('models/' + id + '/index.html'), /href="\.\.\/\.\.\/preview.html#leaderboard"/);

for (const m of models) {
  const d = profiles[m.model];
  const page = read('v1/' + m.model.toLowerCase() + '/index.html');
  assert.match(page, /href="\.\.\/\.\.\/#leaderboard"/);
  assert.doesNotMatch(page, /IRT-DW2|HardBench-Core|preview\.html/);
  assert.equal(values(m.scores).length, 7);
  assert.equal(values(m.subsystemAtomPass).length, 5);
  assert.equal(values(m.judgeModule).length, 3);
  assert.equal(values(d.genres).length, 9);
  assert.equal(sum(values(d.genres).map(g => g.games)), 65);
  assert.equal(sum(values(d.decisions)), tests.overall);
  assert.ok(d.interval[0] < m.scores.overall && m.scores.overall < d.interval[1]);
  for (const keys of [['visual','logic','geometry','audio'], ['public','hidden']]) {
    const groups = keys.map(k => d.atomGroups[k]);
    assert.equal(sum(groups.map(g => g.n)), tests.overall);
    const weighted = sum(groups.map(g => g.n * g.atom)) / tests.overall;
    assert.ok(Math.abs(weighted - m.scores.atom) < 0.011, m.model);
  }
}
assert.equal(sum(values(profiles).map(d => d.decisions.pass + d.decisions.fail)), 20987);
for (const key of Object.keys(average)) {
  const mean = sum(models.map(m => m.scores[key])) / models.length;
  assert.ok(Math.abs(mean - average[key]) < 0.011, key);
}
console.log('Verified both leaderboards, 50 model profiles and the shared team page.');
