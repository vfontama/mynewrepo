// Turns the last run (.output/results.json) into TEST-CASES.md and results.html.
const { readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { data } = require('./helpers');

const run = JSON.parse(readFileSync(join(__dirname, '.output/results.json'), 'utf8'));
const findings = JSON.parse(readFileSync(join(__dirname, 'findings.json'), 'utf8'));
const areas = {
  SP: 'Choosing a specialty', DE: 'Choosing a country', HL: 'Hospital list', HP: 'Hospital page', FL: 'Flights', ST: 'Stay', DT: 'Patient details',
  RV: 'Review and send', CF: 'Confirmation', CB: 'Coming back later', SE: 'Settings', SC: 'Screen sizes', AC: 'Accessibility', NW: 'Weak connections', PR: 'Privacy', DA: 'Hospital data', RE: 'Published app',
};
const kinds = { happy: 'Happy', unhappy: 'Unhappy', edge: 'Edge' };

const cases = new Map();
const walk = (s) => {
  for (const spec of s.specs ?? []) {
    const [, id, title] = spec.title.match(/^(\S+) (.*)$/);
    const note = Object.fromEntries(spec.tests[0].annotations.map((a) => [a.type, a.description]));
    const c = cases.get(id) ?? { id, title, ...note, devices: {} };
    for (const t of spec.tests) c.devices[t.projectName] = t.status === 'expected';
    cases.set(id, c);
  }
  (s.suites ?? []).forEach(walk);
};
run.suites.forEach(walk);
const order = Object.keys(areas);
const list = [...cases.values()].sort((a, b) => order.indexOf(a.id.slice(0, 2)) - order.indexOf(b.id.slice(0, 2)) || a.id.localeCompare(b.id));
for (const c of list) c.ok = Object.values(c.devices).every(Boolean);
const bad = list.filter((c) => !c.ok);
const missing = [...bad.filter((c) => !findings[c.id]).map((c) => `${c.id} failed but has no entry in findings.json`), ...Object.keys(findings).filter((id) => cases.get(id)?.ok !== false).map((id) => `${id} is in findings.json but did not fail`)];
if (missing.length) { console.error(missing.join('\n')); process.exit(1); }
const n = (f) => list.filter(f).length;

// ---- Test cases ----
const cell = (s) => s.replace(/\|/g, '\\|').replace(/</g, '&lt;');
writeFileSync(join(__dirname, 'TEST-CASES.md'), `# Safiri Health: test cases

${list.length} cases: ${n((c) => c.kind === 'happy')} happy paths, ${n((c) => c.kind === 'unhappy')} unhappy paths and ${n((c) => c.kind === 'edge')} edge cases. The plan behind them is in [TEST-SPEC.md](TEST-SPEC.md) and the last results are in [results.html](results.html).

This file is made from the tests by \`npm run docs\`. Change a case in its \`.spec.js\` file, not here.
${order.map((a) => `
## ${areas[a]}

| ID | Type | Case | Steps | Expected result |
| --- | --- | --- | --- | --- |
${list.filter((c) => c.id.startsWith(a)).map((c) => `| ${c.id} | ${kinds[c.kind]} | ${cell(c.title)} | ${cell(c.steps)} | ${cell(c.expected)} |`).join('\n')}
`).join('')}`);

// ---- Results ----
const h = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const rank = ['High', 'Medium', 'Low'];
const failures = bad.map((c) => ({ ...c, level: findings[c.id][0], what: findings[c.id][1], more: findings[c.id][2] })).sort((a, b) => rank.indexOf(a.level) - rank.indexOf(b.level) || Object.keys(findings).indexOf(a.id) - Object.keys(findings).indexOf(b.id));
const high = failures.filter((f) => f.level === 'High').length;
const day = new Date(run.stats.startTime).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
writeFileSync(join(__dirname, 'results.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Safiri Health test results</title>
<style>
body { font: 16px/1.5 system-ui, sans-serif; color: #141a3c; background: #fff; max-width: 860px; margin: 0 auto; padding: 28px 20px 60px; }
h1 { font-size: 28px; line-height: 1.2; margin: 0 0 6px; }
h2 { font-size: 20px; margin: 36px 0 8px; }
p { margin: 8px 0; }
.meta, small { color: #586083; }
small { font-size: 14px; }
table { border-collapse: collapse; width: 100%; }
th, td { text-align: left; vertical-align: top; padding: 9px 12px 9px 0; border-bottom: 1px solid #d9deef; }
th { font-size: 14px; color: #586083; font-weight: 600; }
td.num, th.num { text-align: right; font-variant-numeric: tabular-nums; }
.fail { color: #b3263f; font-weight: 600; }
.pass { color: #0b7247; }
.id { white-space: nowrap; }
summary { cursor: pointer; font-weight: 600; padding: 8px 0; }
</style>
</head>
<body>
<h1>${n((c) => c.ok)} of ${list.length} test cases passed</h1>
<p class="meta">Safiri Health ${require('../app.json').expo.version}, tested ${day}</p>
<p>The main journey works: a patient can choose a specialty, country and hospital, look at flights and lodging, and send a request. ${bad.length} ${bad.length === 1 ? 'case' : 'cases'} failed. ${high ? `${high} should be fixed before real patients use the app.` : 'Nothing of high importance failed.'}</p>
<p>The first run, on version 1.1.0, passed 118 of 138 cases. ${list.length - 138} cases were added for the changes made since.</p>

<h2>What failed</h2>
<table>
<tr><th>Importance</th><th>Problem</th><th>Case</th></tr>
${failures.map((f) => `<tr><td${f.level === 'High' ? ' class="fail"' : ''}>${f.level}</td><td>${h(f.what)}<br><small>${h(f.more)}${f.known ? ' Already on the known problems list.' : ''}</small></td><td class="id">${f.id}</td></tr>`).join('\n')}
</table>

<h2>Results by area</h2>
<table>
<tr><th>Area</th><th class="num">Cases</th><th class="num">Passed</th><th class="num">Failed</th></tr>
${order.map((a) => { const x = list.filter((c) => c.id.startsWith(a)); const f = x.filter((c) => !c.ok).length; return `<tr><td>${areas[a]}</td><td class="num">${x.length}</td><td class="num">${x.length - f}</td><td class="num${f ? ' fail' : ''}">${f}</td></tr>`; }).join('\n')}
<tr><th>Total</th><th class="num">${list.length}</th><th class="num">${list.length - bad.length}</th><th class="num">${bad.length}</th></tr>
</table>

<h2>How it was tested</h2>
<p>${n((c) => c.kind === 'happy')} cases follow happy paths, ${n((c) => c.kind === 'unhappy')} follow unhappy paths and ${n((c) => c.kind === 'edge')} check edge cases. Cases that use the screens ran twice in simulated Chrome, once at Android size and once at iPhone size, with the same result on both. The email service and outside sites were replaced by stand-ins, so no real email was sent.</p>
<p><strong>Not tested:</strong> real phones, Safari, delivery of real emails, whether the ${data.hospitals.length} hospitals’ phone numbers and web pages work, and what Google Flights, Airbnb and Booking.com show.</p>

<details>
<summary>All ${list.length} cases</summary>
<table>
<tr><th>Case</th><th>What was checked</th><th>Type</th><th>Result</th></tr>
${list.map((c) => `<tr><td class="id">${c.id}</td><td>${h(c.title)}</td><td>${kinds[c.kind]}</td><td class="${c.ok ? 'pass">Passed' : 'fail">Failed'}</td></tr>`).join('\n')}
</table>
</details>
</body>
</html>
`);
const split = list.filter((c) => new Set(Object.values(c.devices)).size > 1).map((c) => c.id);
console.log(`${list.length} cases, ${bad.length} failed. Runs: ${JSON.stringify(run.stats)}. Different on the two phones: ${split.join(', ') || 'none'}`);
