// The hospital file, checked without a phone.
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { tc, expect, data } = require('./helpers');

const { hospitals } = data;
const bad = (test) => hospitals.filter(test).map((h) => h.id);

tc('DA-01', 'happy', 'Every hospital record is complete', {
  steps: 'Check the id, name, country, city, airport code, specialties and checked date of all 66 records.', expected: 'All are present and valid, and no id or name repeats.',
}, () => {
  const spec = new Set(data.specialties.map((s) => s.id));
  expect(hospitals).toHaveLength(66);
  expect(new Set(hospitals.map((h) => h.id)).size).toBe(66);
  expect(new Set(hospitals.map((h) => h.name)).size).toBe(66);
  expect(bad((h) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(h.id) || !h.name || !h.city || !['IN', 'TR', 'CN', 'ZA'].includes(h.country) || !/^[A-Z]{3}$/.test(h.airport))).toEqual([]);
  expect(bad((h) => !h.specialties.length || h.specialties.some((s) => !spec.has(s)) || h.doctors.some((d) => !spec.has(d.specialty)))).toEqual([]);
  expect(bad((h) => !/^\d{4}-\d\d-\d\d$/.test(h.checkedOn))).toEqual([]);
});
tc('DA-02', 'happy', 'Contact details are well formed', {
  steps: 'Check every phone, WhatsApp number and email.', expected: 'Numbers are international. A number from another country is explained in a note patients can read. Emails are valid.',
}, () => {
  const dial = { IN: '+91', TR: '+90', CN: '+86', ZA: '+27' };
  for (const k of ['phone', 'whatsapp']) expect(bad((h) => h[k] && !(/^\+\d{8,15}$/.test(h[k]) && (h[k].startsWith(dial[h.country]) || /number/.test(h.contactNote ?? '')))), k).toEqual([]);
  expect(bad((h) => h.email && !/^[^\s@,]+@[^\s@,]+\.[a-z]{2,}$/i.test(h.email))).toEqual([]);
});
tc('DA-03', 'unhappy', 'No contact detail without a source', {
  steps: 'Look for a phone, WhatsApp, email or address with no source page.', expected: 'None is found.',
}, () => {
  for (const k of ['phone', 'whatsapp', 'email', 'address']) expect(bad((h) => h[k] && !h.sources[k]), k).toEqual([]);
});
tc('DA-04', 'happy', 'Ratings are possible values with a source', {
  steps: 'Check every rating and ranking.', expected: 'Scores fall between 0 and their scale, and each names its source.',
}, () => {
  expect(bad((h) => h.ratings.some((r) => !r.source || !(r.score > 0 && r.score <= r.scale)))).toEqual([]);
  expect(bad((h) => (h.rankings ?? []).some((r) => !r.source || !r.result))).toEqual([]);
});
tc('DA-05', 'happy', 'Web links are secure and well formed', {
  steps: 'Check every website, international page, doctor search and doctor profile link.', expected: 'All are valid https addresses.',
}, () => {
  const links = hospitals.flatMap((h) => [h.website, h.internationalPage, h.doctorsUrl, ...h.doctors.map((d) => d.url)].filter(Boolean).map((u) => [h.id, u]));
  expect(links.length).toBeGreaterThan(66);
  expect(links.filter(([, u]) => { try { return new URL(u).protocol !== 'https:'; } catch { return true; } })).toEqual([]);
});
tc('DA-06', 'edge', 'Both copies of the hospital file match', {
  steps: 'Compare the app’s copy with the one at the top of the repository.', expected: 'They are identical.',
}, () => {
  expect(readFileSync(join(__dirname, '../data/hospitals.json')).equals(readFileSync(join(__dirname, '../../data/hospitals.json')))).toBe(true);
});
