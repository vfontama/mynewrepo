// The published build and the live site.
const { execFileSync } = require('node:child_process');
const { readdirSync, readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');
const { gzipSync } = require('node:zlib');
const { tc, expect } = require('./helpers');

const docs = join(__dirname, '../../docs');
const js = join(docs, '_expo/static/js/web');
const LIVE = 'https://vfontama.github.io/mynewrepo/';
const get = (url) => execFileSync('curl', ['-sSf', '--max-time', '30', url], { maxBuffer: 50e6 });

tc('RE-01', 'happy', 'The code passes its type check', { steps: 'Run npm run typecheck.', expected: 'No errors.' }, () => {
  execFileSync('npm', ['run', 'typecheck'], { cwd: join(__dirname, '..'), stdio: 'pipe' });
});
tc('RE-02', 'happy', 'The live site is the build that was tested', {
  steps: 'Download the live page and code and compare them with /docs.', expected: 'They are identical.',
}, () => {
  expect(get(LIVE).equals(readFileSync(join(docs, 'index.html')))).toBe(true);
  const [file] = readdirSync(js);
  expect(get(`${LIVE}_expo/static/js/web/${file}`).equals(readFileSync(join(js, file)))).toBe(true);
});
tc('RE-03', 'edge', 'The download is small enough for mobile data', {
  steps: 'Measure the compressed code.', expected: 'Under 300 KB.',
}, () => {
  const size = readdirSync(js).reduce((n, f) => n + gzipSync(readFileSync(join(js, f))).length, 0);
  expect(size).toBeLessThan(300_000);
});
tc('RE-04', 'unhappy', 'No private concierge address in the public code', {
  steps: 'Read the settings file and search the published code for personal email addresses.', expected: 'The address is empty and none is found.',
}, () => {
  expect(JSON.parse(readFileSync(join(__dirname, '../concierge.config.json'), 'utf8')).conciergeEmail).toBe('');
  const code = readdirSync(js).map((f) => readFileSync(join(js, f), 'utf8')).join('');
  expect(code.match(/[\w.+-]+@(hotmail|gmail|outlook|yahoo|live)\.\w+/gi) ?? []).toEqual([]);
});
tc('RE-05', 'happy', 'The app can be added to a phone’s home screen', {
  steps: 'Check the web app manifest and its icon.', expected: 'It has a name, a start page and an icon that exists.',
}, () => {
  const m = JSON.parse(readFileSync(join(docs, 'manifest.json'), 'utf8'));
  expect(m.name).toBe('Safiri Health');
  expect(existsSync(join(docs, m.start_url))).toBe(true);
  for (const i of m.icons) expect(existsSync(join(docs, i.src))).toBe(true);
});
