// Steps 1 to 3: specialty, destination, hospital list and hospital page.
const { tc, expect, data, heart, full } = require('./helpers');

const names = { IN: 'India', TR: 'Turkey', CN: 'China', ZA: 'South Africa' };
const find = (s, c) => data.hospitals.filter((h) => (!s || h.specialties.includes(s)) && (!c || h.country === c));
const plural = (n) => (n === 1 ? '1 hospital' : `${n} hospitals`);
const plain = {
  cardiology: 'Heart', oncology: 'Cancer', obgyn: 'Women and pregnancy', pediatrics: 'Children', dental: 'Teeth', orthopedics: 'Bones and joints',
  fertility: 'Fertility', neurology: 'Brain and nerves', transplant: 'Organ transplant', urology: 'Kidney and bladder', ophthalmology: 'Eyes',
  ent: 'Ear, nose and throat', gastroenterology: 'Stomach and liver', cosmetic: 'Cosmetic surgery', bariatric: 'Weight loss',
  'general-surgery': 'General surgery', dermatology: 'Skin', endocrinology: 'Diabetes and hormones', pulmonology: 'Lungs', rehabilitation: 'Recovery and rehab',
};
const homeSearch = 'Try “knee” or “cancer”';
const listSearch = 'Hospital name or city';
/** Names of the hospital cards on screen, in order. */
const cards = async (app) => {
  const known = new Set(data.hospitals.map((h) => h.name));
  return (await app.page.getByRole('button').evaluateAll((els) => els.map((e) => e.innerText.split('\n')[0]))).filter((n) => known.has(n));
};

// ---- Specialty ----
tc('SP-01', 'happy', 'First screen offers specialties and an emergency warning', {
  steps: 'Open the app for the first time.',
  expected: 'The question “What do you need treatment for?”, all 20 specialties and the emergency advice are shown. No “Continue your request”.',
}, async ({ app }) => {
  await app.open();
  await app.sees('What do you need treatment for?', /In an emergency, go to your nearest hospital/);
  for (const p of Object.values(plain)) await expect(app.button(new RegExp(`^${p}`))).toHaveCount(1);
  await app.lacks('Continue your request');
});
tc('SP-02', 'happy', 'Every specialty can be chosen', {
  steps: 'Tap each of the 20 specialties in turn.',
  expected: 'Each one opens step 2 for that specialty.',
}, async ({ app }) => {
  await app.open();
  for (const [id, p] of Object.entries(plain)) {
    await app.chooseSpecialty(p);
    await expect.poll(async () => (await app.saved())?.specialty).toBe(id);
    await app.tap('Back');
    await app.sees('What do you need treatment for?');
  }
});
tc('SP-03', 'happy', 'Everyday words find the right specialty', {
  steps: 'Search for knee, cancer, pregnancy, teeth, sugar, fibroids, kidney, eye and stroke.',
  expected: 'Each search lists the matching specialty, such as Bones and joints for “knee”.',
}, async ({ app }) => {
  await app.open();
  for (const [word, p] of Object.entries({ knee: 'Bones and joints', cancer: 'Cancer', pregnancy: 'Women and pregnancy', teeth: 'Teeth', sugar: 'Diabetes and hormones', fibroids: 'Women and pregnancy', kidney: 'Kidney and bladder', eye: 'Eyes', stroke: 'Brain and nerves' })) {
    await app.field(homeSearch).fill(word);
    await expect(app.button(new RegExp(`^${p}`)), word).toBeVisible();
  }
});
tc('SP-04', 'happy', 'British and American spellings both work', {
  steps: 'Search for paediatrics, pediatrics, orthopaedics, orthopedics, gynaecology, gynecology, tumour and tumor.',
  expected: 'Both spellings find the same specialty.',
}, async ({ app }) => {
  await app.open();
  for (const [word, p] of Object.entries({ paediatrics: 'Children', pediatrics: 'Children', orthopaedics: 'Bones and joints', orthopedics: 'Bones and joints', gynaecology: 'Women and pregnancy', gynecology: 'Women and pregnancy', tumour: 'Cancer', tumor: 'Cancer' })) {
    await app.field(homeSearch).fill(word);
    await expect(app.button(new RegExp(`^${p}`)), word).toBeVisible();
  }
});
tc('SP-05', 'edge', 'Search ignores capitals and extra spaces', {
  steps: 'Search for “  KNEE  ”.', expected: 'Bones and joints is listed.',
}, async ({ app }) => {
  await app.open();
  await app.field(homeSearch).fill('  KNEE  ');
  await expect(app.button(/^Bones and joints/)).toBeVisible();
});
tc('SP-06', 'unhappy', 'A search with no match gives advice', {
  steps: 'Search for “xyzxyz”, then clear the search.',
  expected: 'A message suggests what to try. Clearing brings all specialties back.',
}, async ({ app }) => {
  await app.open();
  await app.field(homeSearch).fill('xyzxyz');
  await app.sees(/Nothing matches “xyzxyz”. Try a body part/);
  await app.tap('Clear search');
  await expect(app.button(/^Heart/)).toBeVisible();
});
tc('SP-07', 'unhappy', 'Symbols and code in the search box are harmless', {
  steps: 'Search for “.*(<b>[”.', expected: 'The app says nothing matches. It does not crash.',
}, async ({ app }) => {
  await app.open();
  await app.field(homeSearch).fill('.*(<b>[');
  await app.sees(/Nothing matches/);
});
tc('SP-08', 'unhappy', 'Natural phrases find a specialty', {
  steps: 'Search for “knee pain”, “heart surgery”, “breast cancer” and “eye doctor”.',
  expected: 'Each phrase lists the related specialty.',
}, async ({ app }) => {
  await app.open();
  const missed = [];
  for (const [word, p] of Object.entries({ 'knee pain': 'Bones and joints', 'heart surgery': 'Heart', 'breast cancer': 'Cancer', 'eye doctor': 'Eyes' })) {
    await app.field(homeSearch).fill(word);
    await app.page.waitForTimeout(100);
    if (!(await app.button(new RegExp(`^${p}`)).count())) missed.push(word);
  }
  expect(missed, 'phrases that found nothing').toEqual([]);
});

// ---- Destination ----
tc('DE-01', 'happy', 'Hospital counts are right for every specialty and country', {
  steps: 'For each of the 20 specialties, open step 2 and read the four country cards.',
  expected: 'Each card shows the number of matching hospitals in the data file.',
}, async ({ app }) => {
  await app.open();
  for (const [id, p] of Object.entries(plain)) {
    await app.chooseSpecialty(p);
    for (const [code, name] of Object.entries(names)) {
      const n = find(id, code).length;
      await expect(app.button(new RegExp(`^${name}`)), `${p}, ${name}`).toContainText(n ? plural(n) : 'None listed yet');
    }
    await app.tap('Back');
    await app.sees('What do you need treatment for?');
  }
});
tc('DE-02', 'unhappy', 'A country with no hospitals cannot be chosen', {
  steps: 'Choose Skin, then try to tap China. Repeat for Weight loss.',
  expected: 'China says “None listed yet” and tapping it does nothing.',
}, async ({ app }) => {
  await app.open();
  for (const p of ['Skin', 'Weight loss']) {
    await app.chooseSpecialty(p);
    const china = app.button(/^China/);
    await expect(china).toContainText('None listed yet');
    await expect(china).toBeDisabled();
    await china.click({ force: true });
    await app.onStep(2);
    await app.tap('Back');
  }
});
tc('DE-03', 'edge', 'Changing the country clears the old hospital', {
  steps: 'Choose a hospital in India, go back to step 2 and choose Turkey.',
  expected: 'The Indian hospital is no longer chosen, and the list shows Turkish hospitals.',
}, async ({ app }) => {
  await app.at('destination', { ...heart, doctor: 'Dr. X' });
  await app.chooseCountry('Turkey');
  await app.sees('Cardiology hospitals in Turkey');
  await expect.poll(async () => { const t = await app.saved(); return [t.hospitalId, t.doctor]; }).toEqual([null, null]);
});
tc('DE-04', 'edge', 'Changing the specialty clears the old hospital', {
  steps: 'Choose a heart hospital, return to the first screen and choose Cancer.',
  expected: 'The heart hospital is no longer chosen.',
}, async ({ app }) => {
  await app.at('destination', heart);
  await app.tap('Back');
  await app.sees('Continue your request');
  await app.chooseSpecialty('Cancer');
  await expect.poll(async () => (await app.saved()).hospitalId).toBe(null);
});

// ---- Hospital list ----
tc('HL-01', 'happy', 'The right hospitals are listed for every specialty and country', {
  steps: 'Open the list for all 80 combinations of specialty and country (78 have hospitals).',
  expected: 'Each list holds exactly the matching hospitals in the data file.',
}, async ({ app }) => {
  await app.open();
  for (const [id, p] of Object.entries(plain)) {
    await app.chooseSpecialty(p);
    for (const [code, name] of Object.entries(names)) {
      const want = find(id, code).map((h) => h.name).sort();
      if (!want.length) continue;
      await app.chooseCountry(name);
      expect((await cards(app)).sort(), `${p}, ${name}`).toEqual(want);
      await app.tap('Back');
      await app.onStep(2);
    }
    await app.tap('Back');
    await app.sees('What do you need treatment for?');
  }
});
tc('HL-02', 'happy', 'Search by hospital name, city and address', {
  steps: 'In the India heart list, search for “apollo”, “kochi” and “sector 38”.',
  expected: 'Only hospitals whose name, city or address match are listed.',
}, async ({ app }) => {
  await app.at('hospitals', heart);
  for (const word of ['apollo', 'kochi', 'sector 38']) {
    await app.field(listSearch).fill(word);
    const want = find('cardiology', 'IN').filter((h) => `${h.name} ${h.city} ${h.address}`.toLowerCase().includes(word)).map((h) => h.name).sort();
    expect(want.length).toBeGreaterThan(0);
    await expect.poll(async () => (await cards(app)).sort(), word).toEqual(want);
  }
});
tc('HL-03', 'happy', 'Filter by city, then remove the filter', {
  steps: 'In the India heart list, tap Chennai, then tap it again.',
  expected: 'Only Chennai hospitals are shown, then the whole list returns.',
}, async ({ app }) => {
  await app.at('hospitals', heart);
  const all = find('cardiology', 'IN');
  await app.tap('Chennai');
  await expect.poll(async () => (await cards(app)).length).toBe(all.filter((h) => h.city === 'Chennai').length);
  await app.tap('Chennai');
  await expect.poll(async () => (await cards(app)).length).toBe(all.length);
});
tc('HL-04', 'happy', 'Filter by JCI accreditation', {
  steps: 'In the India heart list, tap “JCI accredited”.', expected: 'Only JCI-accredited hospitals are listed.',
}, async ({ app }) => {
  await app.at('hospitals', heart);
  await app.tap('JCI accredited');
  const want = find('cardiology', 'IN').filter((h) => h.accreditations.includes('JCI')).map((h) => h.name).sort();
  await expect.poll(async () => (await cards(app)).sort()).toEqual(want);
});
tc('HL-05', 'edge', 'No JCI filter where no hospital has it', {
  steps: 'Open the South Africa heart list.', expected: 'The “JCI accredited” filter is not offered.',
}, async ({ app }) => {
  await app.at('hospitals', { specialty: 'cardiology', country: 'ZA' });
  await app.sees('Cardiology hospitals in South Africa');
  await expect(app.button('JCI accredited')).toHaveCount(0);
});
tc('HL-06', 'unhappy', 'Filters that match nothing can be cleared', {
  steps: 'Tap Chennai and search for “mumbai”. Then tap “Clear filters”.',
  expected: '“No hospital matches those filters” appears, then the whole list returns.',
}, async ({ app }) => {
  await app.at('hospitals', heart);
  await app.tap('Chennai');
  await app.field(listSearch).fill('mumbai');
  await app.sees('No hospital matches those filters.', '0 hospitals');
  await app.tap('Clear filters');
  await expect.poll(async () => (await cards(app)).length).toBe(find('cardiology', 'IN').length);
});
tc('HL-07', 'happy', 'List is ranked best first, one source at a time', {
  steps: 'In the India heart list, tap each “Rank by” source.',
  expected: 'Scores from that source run from high to low, followed by hospitals it has not rated.',
}, async ({ app }) => {
  await app.at('hospitals', heart);
  const list = find('cardiology', 'IN');
  for (const [chip, source] of [['Newsweek 2026', "Newsweek World's Best Hospitals 2026"], ['Vaidam patients', 'Vaidam patient reviews'], ['MediGence', 'MediGence']]) {
    await app.tap(chip);
    await app.sees(`best on ${chip} first`);
    const order = (await cards(app)).map((n) => list.find((h) => h.name === n).ratings.find((r) => r.source === source)?.score ?? -1);
    expect(order[0]).toBeGreaterThan(0);
    expect(order, source).toEqual([...order].sort((a, b) => b - a));
  }
});
tc('HL-08', 'edge', 'Hospitals with no rating come last and say so', {
  steps: 'Open the South Africa heart list.', expected: 'Unrated hospitals show “Not rated yet” and come after every rated one.',
}, async ({ app }) => {
  await app.at('hospitals', { specialty: 'cardiology', country: 'ZA' });
  await app.sees('Not rated yet');
  const list = find('cardiology', 'ZA');
  const rated = (await cards(app)).map((n) => { const h = list.find((x) => x.name === n); return h.ratings.length + (h.rankings?.length ?? 0) > 0; });
  expect(rated.lastIndexOf(true)).toBeLessThan(rated.indexOf(false));
  await expect(app.text('Not rated yet')).toHaveCount(rated.filter((r) => !r).length);
});
tc('HL-09', 'unhappy', 'Turkish names can be found from a plain keyboard', {
  steps: 'In the Turkey heart list, search for “Acibadem”, “Koc” and “Sisli”.',
  expected: 'Acıbadem, Koç and Memorial Şişli hospitals are found without typing Turkish letters.',
}, async ({ app }) => {
  await app.at('hospitals', { specialty: 'cardiology', country: 'TR' });
  const missed = [];
  for (const [typed, name] of [['Acibadem', 'Acıbadem Maslak Hospital'], ['Koc', 'Koç University Hospital'], ['Sisli', 'Memorial Şişli Hospital']]) {
    await app.field(listSearch).fill(typed);
    await app.page.waitForTimeout(100);
    if (!(await cards(app)).includes(name)) missed.push(typed);
  }
  expect(missed, 'searches that missed the hospital').toEqual([]);
});
tc('HL-10', 'unhappy', 'Hospital name and city can be searched together', {
  steps: 'In the India heart list, search for “apollo hyderabad”.', expected: 'The Apollo hospital in Hyderabad is listed.',
}, async ({ app }) => {
  await app.at('hospitals', heart);
  await app.field(listSearch).fill('apollo hyderabad');
  await expect.poll(async () => (await cards(app)).length).toBe(1);
});
tc('HL-11', 'edge', 'A list of one reads correctly', {
  steps: 'Open the South Africa list for Recovery and rehab.', expected: 'It says “1 hospital”, not “1 hospitals”.',
}, async ({ app }) => {
  await app.at('hospitals', { specialty: 'rehabilitation', country: 'ZA' });
  await expect(app.text('1 hospital', { exact: true })).toBeVisible();
});

// ---- Hospital page ----
tc('HP-01', 'happy', 'All 66 hospital pages show the right contact details', {
  steps: 'Open every hospital page.',
  expected: 'WhatsApp, Call, Email and Directions show the values in the data file. Details a hospital does not publish are left out and named as missing.',
}, async ({ app, page }) => {
  await app.at('hospital', heart);
  await app.sees('Contact the hospital');
  for (const h of data.hospitals) {
    await page.evaluate((t) => { localStorage.setItem('trip.v1', JSON.stringify({ ...JSON.parse(localStorage.getItem('trip.v1')), ...t })); },
      { specialty: h.specialties[0], country: h.country, hospitalId: h.id });
    await page.reload();
    await expect(page.getByRole('heading', { name: h.name, exact: true }), h.id).toBeVisible();
    const want = [h.whatsapp && `WhatsApp, ${h.whatsapp}`, h.phone && `Call, ${h.phone}`, h.email && `Email, ${h.email}`, `Directions, ${h.address ?? h.city}`].filter(Boolean);
    const got = (await page.getByRole('link').evaluateAll((e) => e.map((x) => x.innerText.replace(/\n+/, ', ')))).filter((l) => /^(WhatsApp|Call|Email|Directions), /.test(l));
    expect(got, h.id).toEqual(want);
    const missing = [!h.phone && 'telephone number', !h.whatsapp && 'WhatsApp number', !h.email && 'email address'].filter(Boolean);
    await expect(app.text(/We couldn’t find a published/), h.id).toHaveCount(missing.length ? 1 : 0);
    for (const m of missing) await expect(app.text(/We couldn’t find a published/), h.id).toContainText(m);
  }
});
tc('HP-02', 'happy', 'Call opens the phone with the hospital’s number', {
  steps: 'On the Medanta page, tap Call.', expected: 'The phone app is asked to dial +919560398936.',
}, async ({ app, page }) => {
  await app.at('hospital', heart);
  await page.getByRole('link', { name: /^Call/ }).click();
  await expect.poll(() => app.links).toEqual(['tel:+919560398936']);
});
tc('HP-03', 'happy', 'WhatsApp opens with an enquiry already written', {
  steps: 'On the Medanta page, tap WhatsApp.',
  expected: 'WhatsApp opens for the hospital’s number. The message names the hospital and specialty and asks about cost, timing and reports.',
}, async ({ app, page }) => {
  await app.at('hospital', heart);
  const url = await app.opens(page.getByRole('link', { name: /^WhatsApp/ }));
  expect(url.host + url.pathname).toBe('wa.me/918796776910');
  const text = url.searchParams.get('text');
  for (const part of ['Medanta', 'Cardiology', 'cost', 'how soon', 'medical reports']) expect(text).toContain(part);
});
tc('HP-04', 'happy', 'Email opens with an enquiry already written', {
  steps: 'On the Medanta page, tap Email.', expected: 'An email to the hospital opens with a subject and the same enquiry.',
}, async ({ app, page }) => {
  await app.at('hospital', heart);
  await page.getByRole('link', { name: /^Email/ }).click();
  await expect.poll(() => app.links.length).toBe(1);
  const url = new URL(app.links[0]);
  expect(url.pathname).toBe('internationalservices@medanta.org');
  expect(url.searchParams.get('subject')).toContain('Cardiology');
  expect(url.searchParams.get('body')).toContain('medical reports');
});
tc('HP-05', 'happy', 'Directions and website links open', {
  steps: 'On the Medanta page, tap Directions, then the website row.', expected: 'Google Maps opens for the hospital, then the hospital’s own site.',
}, async ({ app, page }) => {
  await app.at('hospital', heart);
  const map = await app.opens(page.getByRole('link', { name: /^Directions/ }));
  expect(map.host).toBe('www.google.com');
  expect(map.searchParams.get('query')).toContain('Medanta');
  const h = data.hospitals.find((x) => x.id === heart.hospitalId);
  const site = await app.opens(page.getByRole('link', { name: /^(International patients page|Website)/ }));
  expect(site.host).toBe(new URL(h.internationalPage ?? h.website).host);
});
tc('HP-06', 'unhappy', 'A hospital with few published details is still usable', {
  steps: 'Open Dünyagöz, which publishes no phone, email or address.',
  expected: 'No Call or Email row. The app says they could not be found. Directions uses the city.',
}, async ({ app, page }) => {
  await app.at('hospital', { specialty: 'ophthalmology', country: 'TR', hospitalId: 'dunyagoz-istanbul' });
  await app.sees(/couldn’t find a published telephone number or email address/, 'Not rated yet');
  await expect(page.getByRole('link', { name: /^(Call|Email)/ })).toHaveCount(0);
  await expect(page.getByRole('link', { name: /^Directions\s*Istanbul$/ })).toBeVisible();
});
tc('HP-07', 'happy', 'Every rating shows its score, scale and source', {
  steps: 'Open Medanta, which has three ratings.', expected: 'All three show score, scale, source and number of reviews.',
}, async ({ app }) => {
  await app.at('hospital', heart);
  await app.sees('90.9/100', /Newsweek World's Best Hospitals 2026/, '4.3/5', /MediGence, 11,778 reviews/, '3.8/5', /Vaidam patient reviews, 69 reviews/);
});
tc('HP-08', 'happy', 'Only doctors for the chosen specialty are listed', {
  steps: 'Open Fortis Memorial for Cancer, then for Heart.', expected: 'Two cancer doctors are listed for Cancer and none for Heart.',
}, async ({ app, page }) => {
  await app.at('hospital', { specialty: 'oncology', country: 'IN', hospitalId: 'fortis-memorial-gurugram' });
  await app.sees('Dr. Vedant Kabra', 'Dr. Nitesh Rohatgi');
  await expect(app.button('Prefer this doctor')).toHaveCount(2);
  await page.evaluate(() => localStorage.setItem('trip.v1', JSON.stringify({ ...JSON.parse(localStorage.getItem('trip.v1')), specialty: 'cardiology' })));
  await page.reload();
  await app.sees('Contact the hospital');
  await app.lacks(/^Dr\./);
});
tc('HP-09', 'happy', 'A preferred doctor can be chosen and removed', {
  steps: 'Prefer a doctor at Fortis Memorial and look at Review. Then remove the choice.',
  expected: 'The doctor appears in the request, then disappears.',
}, async ({ app }) => {
  await app.at('hospital', { ...full, specialty: 'oncology', hospitalId: 'fortis-memorial-gurugram' });
  await app.tap('Prefer this doctor');
  await expect(app.button('Preferred doctor', { exact: true })).toHaveCount(1);
  await expect.poll(async () => (await app.saved()).doctor).toBe('Dr. Vedant Kabra');
  await app.tap('Choose this hospital');
  await app.tap('Skip flights for now');
  await app.tap('Continue to your details');
  await app.toReview();
  await expect(app.row('Preferred doctor')).toHaveText('Dr. Vedant Kabra');
  await app.tap('Edit hospital');
  await app.tap('Preferred doctor');
  await expect.poll(async () => (await app.saved()).doctor).toBe(null);
});
tc('HP-10', 'edge', 'Choosing another hospital drops the preferred doctor', {
  steps: 'Prefer a doctor at Fortis Memorial, go back and choose Medanta.', expected: 'The Fortis doctor is not sent with a Medanta request.',
}, async ({ app }) => {
  await app.at('hospital', { ...full, specialty: 'oncology', hospitalId: 'fortis-memorial-gurugram' });
  await app.tap('Prefer this doctor');
  await app.tap('Back');
  await app.chooseHospital('Medanta');
  await app.tap('Choose this hospital');
  await expect.poll(async () => { const t = await app.saved(); return [t.hospitalId, t.doctor]; }).toEqual(['medanta-gurugram', null]);
});
tc('HP-11', 'unhappy', 'Looking at another hospital does not change the one chosen', {
  steps: 'Choose Medanta and continue to flights. Go back to the list, open Artemis to read it, then go back without choosing it.',
  expected: 'Medanta is still the chosen hospital.',
}, async ({ app }) => {
  await app.at('hospital', heart);
  await app.tap('Choose this hospital');
  await app.onStep(4);
  await app.tap('Back');
  await app.sees('Contact the hospital');
  await app.tap('Back');
  await app.chooseHospital('Artemis');
  await app.tap('Back');
  await app.field(listSearch).waitFor();
  await app.page.waitForTimeout(500);
  expect((await app.saved()).hospitalId, 'chosen hospital').toBe('medanta-gurugram');
});
tc('HP-14', 'happy', 'The hospital can be swapped from Review', {
  steps: 'On Review, tap Edit beside Hospital, then “See other hospitals”. Open Artemis and choose it.', expected: 'Review opens again and shows Artemis, with every other answer kept.',
}, async ({ app, page }) => {
  await app.at('review', { ...full, stayType: 'Hotel' });
  await app.tap('Edit hospital');
  await app.tap('See other hospitals');
  await app.chooseHospital('Artemis');
  await app.tap('Choose this hospital');
  await app.onStep(7);
  await expect(page.getByText('Artemis Hospital').first()).toBeVisible();
  await expect(app.row('Type of stay')).toHaveText('Hotel');
  await expect(app.row('Full name')).toHaveText(full.name);
  await page.goBack();
  await app.sees('Your details');
});
tc('HP-12', 'happy', 'The page says when details were checked', {
  steps: 'Open the Medanta page.', expected: 'It shows “Details checked” with the date, and asks people to confirm costs with the hospital.',
}, async ({ app }) => {
  await app.at('hospital', heart);
  await app.sees(/Details checked 24 Dec 2026\. Please confirm costs and availability/);
});
tc('HP-13', 'happy', 'Link to a hospital’s own doctor search', {
  steps: 'Open Life Kingsbury and tap “Find a doctor on their website”.', expected: 'The hospital group’s doctor search opens.',
}, async ({ app }) => {
  await app.at('hospital', { specialty: 'cardiology', country: 'ZA', hospitalId: 'life-kingsbury-cape-town' });
  const url = await app.opens(app.button('Find a doctor on their website'));
  expect(url.host).toBe(new URL(data.hospitals.find((h) => h.id === 'life-kingsbury-cape-town').doctorsUrl).host);
});
