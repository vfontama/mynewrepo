---
name: safiri-health
description: Change, test or release the Safiri Health medical tourism app (medical-tourism-app/, docs/) in vfontama/mynewrepo. Use for its screens, hospital data, concierge email, flight or hotel links, or web build.
---

# Working on Safiri Health

A phone app that takes patients in Africa from a medical specialty to a hospital abroad, optional flight and lodging research, and a request emailed to a concierge. Expo (React Native) and TypeScript, no server.

Read `medical-tourism-app/SPEC.md` before changing behaviour. It holds the requirements, the rules for each screen, the known problems (K1 to K7) and the launch blockers (L1 to L6). Update it in the same pull request when behaviour changes. `README.md` beside it explains the delivery settings.

The rest of the repository (notebooks, `diabetes/`, `marketing/`, `vehicles/`) is unrelated coursework. Leave it alone.

## Rules that must hold

1. **The repository is public.** Never commit the concierge's email address or real patient details. Leave `conciergeEmail` empty in `concierge.config.json`. The Web3Forms key there is meant to be public.
2. **Never guess hospital facts.** Patients tap these numbers. Use `null` or `[]` when no source is found, and fill `whatsapp` only if the hospital publishes the number as WhatsApp.
3. **Look, don't book.** Flights and stay are optional research. Open outside travel sites only through `useLookAround`, which gives the warning and brings people back.
4. **Never claim a request was sent** unless the service confirmed it. Never send without consent.
5. **Don't mix rating sources.** Show score, scale and source together. Rank by one source at a time.
6. **Don't send test requests to the real service.** They land in the owner's inbox and use a monthly allowance. Intercept the call (see Test), or ask first. Use made-up patients.

## Where things are

Paths are inside `medical-tourism-app/`.

| To change | Edit |
| --- | --- |
| A screen | `src/screens/<Name>.tsx` |
| Trip fields, navigation, saved state | `src/store.tsx` |
| What the concierge receives | `buildSections` in `src/email.ts` |
| Links to flights, lodging, maps, WhatsApp | `src/links.ts` |
| Home countries, airports, phone formats | `src/places.ts` |
| Buttons, fields, page layout, colours | `src/ui.tsx`, `src/theme.ts` |

## Recipes

**Add a question to the form.** Add the field to `Trip` and `emptyTrip` in `store.tsx`, the input to its screen, and a row in `buildSections`. Review and the email both follow from that row. Decide whether `newTrip` should reset it.
- Row labels become property names in the email, so each label must be unique across all sections.
- A new section title also needs an entry in `editScreen` in `Review.tsx`.

**Add a screen.** Add it to the `Screen` type in `store.tsx` and to `screens` in `App.tsx`. Build it with `Page`. If it is a numbered step, update `STEPS` in `ui.tsx` and every `step=` after it.

**Add a specialty.** Add it to `src/specialties.ts` (with everyday name, search words and icon) and to `specialties` in the data file, with the same id.

**Add a destination country.** Update `CountryCode` and `destinations` in `src/data.ts`, the tint and tile in `src/motifs.tsx`, `countries` in the data file, and the country names written in `Home.tsx` and `scripts/build-web.mjs`.

**Change hospital data.** Edit `data/hospitals.json`, then copy it over `/data/hospitals.json` at the repository root. Keep existing ids. Give every contact an entry in `sources`, and update `checkedOn` only for records you checked. A new rating source with a long name needs a short one in `shortNames` in `src/data.ts`. Then run, from the repository root:

```bash
cmp data/hospitals.json medical-tourism-app/data/hospitals.json && node -e '
const d = require("./medical-tourism-app/data/hospitals.json"), bad = [];
const spec = new Set(d.specialties.map(s => s.id)), land = new Set(d.countries.map(c => c.code)), ids = new Set();
for (const h of d.hospitals) {
  const no = m => bad.push(h.id + ": " + m);
  if (ids.has(h.id)) no("duplicate id"); ids.add(h.id);
  if (!h.name || !h.city || !land.has(h.country) || !/^[A-Z]{3}$/.test(h.airport)) no("name, city, country or airport");
  if (!h.specialties.length || h.specialties.some(s => !spec.has(s))) no("specialties");
  for (const k of ["phone", "whatsapp"]) if (h[k] && !/^\+\d{8,15}$/.test(h[k])) no(k + " format");
  for (const k of ["phone", "whatsapp", "email", "address"]) if (h[k] && !h.sources[k]) no(k + " has no source");
  if (h.ratings.some(r => !r.source || !(r.score <= r.scale))) no("rating");
  if (h.doctors.some(x => !spec.has(x.specialty))) no("doctor specialty");
}
console.log(bad.length ? bad.join("\n") : d.hospitals.length + " hospitals OK"); process.exit(bad.length ? 1 : 0)'
```

## Test

There are no automated tests, so check changes in a browser.

```bash
cd medical-tourism-app
npm ci
npm run typecheck
npm run build:web                                  # replaces ../docs
python3 -m http.server 8123 --directory ../docs    # leave running
```

Drive `http://localhost:8123` with Playwright on an iPhone and an Android profile, and work through the acceptance checks in SPEC.md section 9 that your change touches. Block outside sites and answer the email service yourself:

```js
await context.route('https://api.web3forms.com/**', (r) => r.fulfill({
  status: 200, contentType: 'application/json',
  headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' },
  body: '{"success":true}',
}));
```

Also try `status: 500` to see the failure message.

Traps:
- Checkboxes and chips expose no checked or selected state on the web (K3), so read the result from the screen or a screenshot.
- Trip and position are saved in the browser. Use a fresh context for a clean start.
- Opening the app within 3 hours returns to the last step, not Home.
- Never edit `docs/` by hand. The build deletes and recreates it.

## Release

1. Raise `version` in `app.json`. Settings shows this number, so testers can tell which build they have.
2. Run the type check and `npm run build:web`, and commit `docs/` together with the source.
3. Open a pull request. **Merging to `main` publishes** to <https://vfontama.github.io/mynewrepo/>, so merge only when the owner says to.
4. After the merge, check that the live page loads the new `index-<hash>.js` file.

Keep the branch `claude/project-thread-xq5jx8`: the owner's older test link is served from it, and it does not follow `main`.

## Writing for patients

Plain English, short sentences, one main action per screen. Use the everyday word before the medical one. An error says how to fix it. Keep "Not sent yet" visible until a request is sent.
