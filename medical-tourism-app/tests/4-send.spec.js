// Step 7, sending, the confirmation, and coming back later.
const { tc, expect, heart, full, patient, future, KEY, STACK } = require('./helpers');

const go = future(1, 10);
const home = future(1, 24);
const everything = {
  ...full, specialty: 'oncology', hospitalId: 'fortis-memorial-gurugram', doctor: 'Dr. Vedant Kabra', fromAirport: 'LOS', departDate: go.iso, returnDate: home.iso, travellers: 3,
  flightNote: 'Ethiopian ET900', stayType: 'Hotel', stayBudget: '$40 to $80', stayNote: 'Hotel Sample', forSomeoneElse: true, carerName: 'Chidi Test', carerRelation: 'Son',
  whatsappSame: false, whatsapp: '0809 999 8888', medicalNote: 'Made-up condition',
};
const failed = /Your request was not sent/;
/** Every label and value on the Review screen. */
const reviewRows = (app) => app.page.evaluate(() => {
  const rows = {};
  for (const edit of document.querySelectorAll('[aria-label^="Edit "]')) {
    for (const row of [...edit.parentElement.parentElement.children].slice(1)) rows[row.children[0].textContent] = row.children[1].textContent;
  }
  return rows;
});
const notSent = async (app) => {
  await app.sees(failed);
  await app.lacks('Your request is with the concierge');
  expect((await app.saved()).sentRef).toBe('');
};

// ---- Whole journeys ----
tc('RV-01', 'happy', 'Whole journey with every step filled in', {
  steps: 'Start at the first screen. Choose Heart, India and Medanta. Look at flights and lodging, note one of each, fill in the details, agree and send.',
  expected: 'The confirmation appears and one request is sent, holding every choice.',
}, async ({ app }) => {
  await app.open();
  await app.chooseSpecialty('Heart');
  await app.chooseCountry('India');
  await app.chooseHospital('Medanta');
  await app.tap('Choose this hospital');
  await app.pick('Flying from', 'Lagos (LOS)');
  await app.pickDate('Leaving', go.shown);
  await app.pickDate('Returning', home.shown);
  await app.visit('See flights and prices', 'Google Flights');
  await app.field('Flight you liked').last().fill('Ethiopian ET900');
  await app.tapInPanel('Continue to your stay');
  await app.tap('Hotel');
  await app.visit('Booking.com in Gurugram', 'Booking.com');
  await app.field('Place you liked').last().fill('Hotel Sample');
  await app.tapInPanel('Continue to your details');
  await app.fillDetails();
  await app.toReview();
  await app.sees(/Not sent yet/);
  await app.send();
  await app.isSent();
  expect(app.requests).toHaveLength(1);
  expect(app.requests[0]).toMatchObject({
    Specialty: 'Cardiology', Destination: 'India', Hospital: 'Medanta - The Medicity', 'Flying from': 'Lagos (LOS)', Leaving: go.shown, Returning: home.shown,
    'Flight chosen': 'Ethiopian ET900', 'Type of stay': 'Hotel', 'Place chosen': 'Hotel Sample', 'Full name': patient.name, Telephone: '+2348031234567',
  });
});
tc('RV-02', 'happy', 'Shortest journey, skipping flights and lodging', {
  steps: 'Choose Teeth, Turkey and the first hospital. Skip flights and lodging, fill in the details, agree and send.',
  expected: 'The confirmation appears and the request is sent without travel choices.',
}, async ({ app }) => {
  await app.open();
  await app.chooseSpecialty('Teeth');
  await app.chooseCountry('Turkey');
  await app.chooseHospital('Istanbul');
  await app.tap('Choose this hospital');
  await app.tap('Skip flights for now');
  await app.tap('Continue to your details');
  await app.fillDetails();
  await app.toReview();
  await app.send();
  await app.isSent();
  expect(app.requests[0].Specialty).toBe('Dental');
  expect(app.requests[0]).not.toHaveProperty('Leaving');
});

// ---- Review and send ----
tc('RV-03', 'happy', 'The concierge gets exactly what Review shows', {
  steps: 'Fill in every possible answer, compare Review with the request sent.',
  expected: 'All rows match, with the reference, a clear subject and the patient’s email as reply address.',
}, async ({ app }) => {
  await app.at('review', everything);
  const rows = await reviewRows(app);
  expect(Object.keys(rows).length).toBeGreaterThanOrEqual(24);
  await app.send();
  await app.isSent();
  const { access_key, subject, from_name, replyto, Reference, ...sent } = app.requests[0];
  expect(sent).toEqual(rows);
  expect(access_key).toBe(KEY);
  expect(from_name).toBe('Safiri Health');
  expect(replyto).toBe(patient.email);
  expect(Reference).toMatch(/^SF-[A-HJ-NP-Z2-9]{6}$/);
  expect(subject).toBe(`Patient request ${Reference}: ${patient.name}, Oncology in India`);
  await app.sees(Reference);
});
tc('RV-04', 'unhappy', 'Nothing is sent without consent', {
  steps: 'Tap “Send to concierge” without ticking the agreement. Then tick it, untick it and tap again.',
  expected: 'The app asks for the tick each time, and nothing is sent.',
}, async ({ app }) => {
  await app.at('review', full);
  await app.tap('Send to concierge');
  await app.sees('Tick this box, then press Send.');
  await app.consent().click();
  await app.lacks('Tick this box, then press Send.');
  await app.consent().click();
  await app.tap('Send to concierge');
  await app.sees('Tick this box, then press Send.');
  expect(app.requests).toEqual([]);
});
for (const [id, title, service, steps] of [
  ['RV-05', 'Email service breaks down', { status: 500, body: '{"success":false}' }, 'Send while the email service answers with a server error (500).'],
  ['RV-06', 'Email service refuses the request', { status: 200, body: '{"success":false,"message":"Invalid key"}' }, 'Send while the service answers normally but says it did not accept the request.'],
  ['RV-07', 'Monthly email allowance used up', { status: 429, body: '{"success":false}' }, 'Send while the service answers “too many requests” (429).'],
  ['RV-08', 'Email service sends back nonsense', { status: 200, body: '<html>Sign in to Wi-Fi</html>' }, 'Send while a hotel Wi-Fi sign-in page answers instead of the service.'],
  ['RV-09', 'Phone has no internet', 'offline', 'Send with no internet connection.'],
]) tc(id, 'unhappy', title, { steps, expected: 'The app says the request was not sent, never shows the confirmation, and keeps the answers.' }, async ({ app }) => {
  await app.at('review', full);
  app.service = service;
  await app.send();
  await notSent(app);
  expect(app.requests).toHaveLength(1);
  await app.sees(patient.name);
});
tc('RV-10', 'unhappy', 'Email service never answers', {
  steps: 'Send on a connection that hangs, and wait 30 seconds.', expected: 'The button says “Sending…”, then the app gives up and says the request was not sent.',
}, async ({ app, page }) => {
  await page.clock.install();
  await app.at('review', full);
  app.service = 'silent';
  await app.send();
  await expect(app.button('Sending…')).toBeDisabled();
  await page.clock.fastForward(31_000);
  await notSent(app);
});
tc('RV-11', 'unhappy', 'Trying again after a failure works', {
  steps: 'Send while the service is down. Bring it back and press Send again.', expected: 'The second try succeeds with the same reference and the same answers.',
}, async ({ app }) => {
  await app.at('review', everything);
  app.service = 'offline';
  await app.send();
  await notSent(app);
  app.service = { status: 200, body: '{"success":true}' };
  await app.tap('Send to concierge');
  await app.isSent();
  expect(app.requests[1]).toEqual(app.requests[0]);
});
tc('RV-12', 'unhappy', 'Tapping Send twice sends one request', {
  steps: 'Double-tap “Send to concierge” on a slow connection.', expected: 'One request is sent.',
}, async ({ app }) => {
  await app.at('review', full);
  app.service = { status: 200, body: '{"success":true}', delay: 600 };
  await app.consent().click();
  await app.button('Send to concierge').dblclick();
  await app.isSent();
  expect(app.requests).toHaveLength(1);
});
tc('RV-13', 'happy', 'Each Edit button opens the right step', {
  steps: 'On Review, tap Edit for each of the six sections.',
  expected: 'Patient, Carer and Treatment open step 6. Hospital opens the hospital page. Travel opens step 4. Accommodation opens step 5.',
}, async ({ app }) => {
  await app.at('review', everything);
  for (const [section, title] of Object.entries({ patient: 'Your details', carer: 'Your details', treatment: 'Your details', hospital: 'Contact the hospital', travel: 'Plan your flights', accommodation: 'Plan your stay' })) {
    await app.tap(`Edit ${section}`);
    await expect(app.text(title, { exact: true }), section).toBeVisible();
    await app.tap('Back');
    await app.onStep(7);
  }
});
tc('RV-14', 'unhappy', 'After editing the hospital, one tap returns to Review', {
  steps: 'On Review, tap Edit beside Hospital, then “Choose this hospital”.', expected: 'Review opens again.',
}, async ({ app }) => {
  await app.at('review', full);
  await app.tap('Edit hospital');
  await app.tap('Choose this hospital');
  await app.page.waitForTimeout(200);
  await expect(app.text('7 of 7', { exact: true })).toBeVisible({ timeout: 1000 });
});
tc('RV-15', 'unhappy', 'Required details cannot be removed on the way back to Review', {
  steps: 'On Review, tap Edit beside Patient. Delete the name, email and phone number. Press Back instead of Next, agree and send.',
  expected: 'The app refuses to send and says what is missing.',
}, async ({ app }) => {
  await app.at('review', full);
  await app.tap('Edit patient');
  for (const f of ['Patient’s full name', 'Email address', 'Telephone number']) await app.field(f).fill('');
  await app.tap('Back');
  await app.onStep(7);
  await app.send();
  await app.page.waitForTimeout(500);
  expect(app.requests, 'requests sent with no name, email or phone').toEqual([]);
});
tc('RV-16', 'unhappy', 'A space after the email address does not spoil the reply address', {
  steps: 'Enter “ada.test@example.com ” with a space at the end, as phone keyboards often add, and send.', expected: 'The reply address is sent without the space.',
}, async ({ app }) => {
  await app.at('details', { ...full, email: 'ada.test@example.com ' });
  await app.toReview();
  await app.send();
  await app.isSent();
  expect(app.requests[0].replyto).toBe('ada.test@example.com');
});
tc('RV-17', 'unhappy', 'Backup by email app when the service fails', {
  steps: 'With a concierge address saved in Settings, send while the service is down, then tap “Send from my email app”.',
  expected: 'The phone’s email app opens, addressed to the concierge, holding the whole request.',
}, async ({ app }) => {
  await app.at('review', everything, { store: { 'conciergeEmail.v1': 'concierge@example.com' } });
  app.service = { status: 500, body: '{}' };
  await app.send();
  await app.sees(failed);
  const rows = await reviewRows(app);
  await app.tap('Send from my email app');
  await expect.poll(() => app.links.length).toBe(1);
  const url = new URL(app.links[0]);
  expect(url.pathname).toBe('concierge@example.com');
  expect(url.searchParams.get('subject')).toMatch(/^Patient request SF-/);
  for (const [k, v] of Object.entries(rows)) expect(url.searchParams.get('body')).toContain(`${k}: ${v}`);
  await app.sees(/Your email app should now show the request/);
});
tc('RV-18', 'unhappy', 'A backup exists when the email service is down', {
  steps: 'Without changing any settings, send while the service is down.', expected: 'The patient is offered another way to reach the concierge.', known: 'K4',
}, async ({ app }) => {
  await app.at('review', full);
  app.service = { status: 500, body: '{}' };
  await app.send();
  await app.sees(failed);
  await expect(app.button('Send from my email app')).toBeVisible({ timeout: 1000 });
});
tc('RV-19', 'unhappy', 'A request changed after sending is not shown as already sent', {
  steps: 'Send a request. Press the phone’s Back button to the hospital list, choose a different hospital and continue to Review.',
  expected: 'Review says the changed request has not been sent yet.',
}, async ({ app, page }) => {
  await app.at('review', full);
  await app.send();
  await app.isSent();
  for (let i = 0; i < 6; i++) { await page.goBack(); await page.waitForTimeout(80); }
  await app.chooseHospital('Artemis');
  await app.tap('Choose this hospital');
  await app.tap('Skip flights for now');
  await app.tap('Continue to your details');
  await app.toReview();
  await expect(app.row('Hospital').first()).toBeVisible();
  await expect(app.text(/^Already sent/), 'changed request shown as sent').toHaveCount(0);
});

tc('RV-20', 'unhappy', 'Travel dates that have passed are not sent', {
  steps: 'Fill in a request leaving on 10 June 2027. Reopen it on 20 June and go to Review, then send.', expected: 'Review explains that the old dates were removed, and the request is sent without them.',
}, async ({ app, page }) => {
  const now = Date.parse('2027-06-20T10:00:00+01:00');
  await page.clock.install({ time: now });
  await app.at('review', { ...everything, departDate: '2027-06-10', returnDate: '2027-06-18' }, { nav: { at: now - 86400e3 } });
  await app.button(/^Continue your request/).click();
  await app.onStep(7);
  await app.sees(/Your earlier travel dates have passed, so we removed them/);
  await app.send();
  await app.isSent();
  expect(app.requests[0]).not.toHaveProperty('Leaving');
  expect(app.requests[0]).not.toHaveProperty('Returning');
});
tc('RV-21', 'unhappy', 'A request with no answers cannot be sent', {
  steps: 'Reach Review with nothing filled in, agree and tap Send.', expected: 'The app asks for a hospital and sends nothing.',
}, async ({ app }) => {
  await app.at('review', {});
  await app.send();
  await app.sees('Choose a hospital before you send this.');
  await app.page.waitForTimeout(300);
  expect(app.requests).toEqual([]);
});

// ---- Confirmation ----
tc('CF-01', 'happy', 'Confirmation says how the concierge will reply', {
  steps: 'Send three requests, choosing WhatsApp, Phone call and Email.', expected: 'The message says “on WhatsApp”, “by phone” or “by email”, and asks people to wait before booking.',
}, async ({ app, page }) => {
  await app.at('review', full);
  for (const [contactBy, words] of [['WhatsApp', 'on WhatsApp'], ['Phone call', 'by phone'], ['Email', 'by email']]) {
    await page.evaluate(([stack, by, trip]) => {
      localStorage.setItem('trip.v1', JSON.stringify({ ...JSON.parse(localStorage.getItem('trip.v1')), ...trip, contactBy: by, sentRef: '' }));
      localStorage.setItem('nav.v1', JSON.stringify({ stack, away: null, at: Date.now() }));
    }, [STACK, contactBy, full]);
    await page.reload();
    await app.send();
    await app.sees(new RegExp(`will contact you ${words}\\. Please wait to hear from them before you book`));
  }
});
tc('CF-02', 'happy', 'A new search keeps the patient’s details', {
  steps: 'After sending, tap “Start another search”. Choose a new hospital and go to step 6.',
  expected: 'The first screen opens with no old request. The patient’s details are still filled in.',
}, async ({ app }) => {
  await app.at('review', full);
  await app.send();
  await app.isSent();
  await app.tap('Start another search');
  await app.sees('What do you need treatment for?');
  await app.lacks('Continue your request');
  await app.chooseSpecialty('Eyes');
  await app.chooseCountry('China');
  await app.chooseHospital('Zhongshan');
  await app.tap('Choose this hospital');
  await app.tap('Skip flights for now');
  await app.tap('Continue to your details');
  await expect(app.field('Patient’s full name')).toHaveValue(patient.name);
  await expect(app.field('Telephone number')).toHaveValue(patient.phone);
});
tc('CF-03', 'unhappy', 'A new search clears the old trip choices', {
  steps: 'Send a request with a hotel, a budget and 3 travellers. Tap “Start another search”.',
  expected: 'Dates, notes, lodging type, budget and travellers are all cleared, so they cannot slip into the next request.',
}, async ({ app }) => {
  await app.at('review', everything);
  await app.send();
  await app.isSent();
  await app.tap('Start another search');
  await app.sees('What do you need treatment for?');
  await app.page.waitForTimeout(500);
  const t = await app.saved();
  expect([t.departDate, t.returnDate, t.flightNote, t.stayNote, t.medicalNote]).toEqual([null, null, '', '', '']);
  expect({ stayType: t.stayType, stayBudget: t.stayBudget, travellers: t.travellers }).toEqual({ stayType: null, stayBudget: null, travellers: 2 });
});
tc('CF-04', 'edge', 'Reopening after sending starts at the first screen', {
  steps: 'Send a request, close the app and open it again.', expected: 'The first screen opens and does not offer to continue the sent request.',
}, async ({ app, context }) => {
  await app.at('review', full);
  await app.send();
  await app.isSent();
  await app.page.waitForTimeout(400);
  const again = await context.newPage();
  await again.goto('/');
  await expect(again.getByText('What do you need treatment for?')).toBeVisible();
  await expect(again.getByText('Continue your request')).toHaveCount(0);
});

// ---- Coming back later ----
tc('CB-01', 'happy', 'Reloading keeps the step and the answers', {
  steps: 'Fill in part of step 6 and reload.', expected: 'Step 6 opens with the same answers.',
}, async ({ app, page }) => {
  await app.at('details', heart);
  await app.field('Patient’s full name').fill('Ada Test');
  await page.waitForTimeout(500);
  await page.reload();
  await app.onStep(6);
  await expect(app.field('Patient’s full name')).toHaveValue('Ada Test');
});
tc('CB-02', 'happy', 'Reopened within 3 hours, the app returns to the same step', {
  steps: 'Leave on step 5. Open the app in a new tab 2 hours 59 minutes later, then press Back.', expected: 'Step 5 opens, and Back goes to step 4.',
}, async ({ app }) => {
  await app.at('stay', heart, { nav: { at: Date.now() - 179 * 60e3 } });
  await app.onStep(5);
  await app.page.goBack();
  await app.onStep(4);
});
tc('CB-03', 'edge', 'Reopened after 3 hours, the app offers to continue', {
  steps: 'Leave on step 5 and open the app 3 hours 1 minute later. Tap “Continue your request”.', expected: 'The first screen opens with the offer. Tapping it opens step 5.',
}, async ({ app }) => {
  await app.at('stay', heart, { nav: { at: Date.now() - 181 * 60e3 } });
  await app.sees('Continue your request', /Cardiology at Medanta - The Medicity, India\. Not sent yet/);
  await app.button(/^Continue your request/).click();
  await app.onStep(5);
});
tc('CB-04', 'happy', 'The phone’s Back button goes back one step at a time', {
  steps: 'From Review, press the phone’s Back button seven times.', expected: 'Steps 6, 5, 4, the hospital page, the list, step 2 and the first screen open in turn.',
}, async ({ app, page }) => {
  await app.at('review', full);
  for (const text of ['Your details', 'Plan your stay', 'Plan your flights', 'Contact the hospital', 'Cardiology hospitals in India', 'Where would you like to go?', 'What do you need treatment for?']) {
    await page.goBack();
    await expect(app.text(text, { exact: true })).toBeVisible();
  }
});
tc('CB-05', 'unhappy', 'Damaged saved data does not break the app', {
  steps: 'Open the app when the saved answers are unreadable.', expected: 'The first screen opens and can be used.',
}, async ({ app }) => {
  await app.at('review', {}, { store: { 'trip.v1': '{broken', 'nav.v1': 'not json' } });
  await app.sees('What do you need treatment for?');
  await app.chooseSpecialty('Heart');
});
tc('CB-06', 'unhappy', 'The app works when the phone blocks saving', {
  steps: 'Open the app with browser storage switched off and complete a request.', expected: 'The request can still be sent.',
}, async ({ app, page }) => {
  await page.addInitScript(() => {
    for (const m of ['getItem', 'setItem', 'removeItem']) Storage.prototype[m] = () => { throw new DOMException('blocked', 'SecurityError'); };
  });
  await app.open();
  await app.chooseSpecialty('Heart');
  await app.chooseCountry('India');
  await app.chooseHospital('Medanta');
  await app.tap('Choose this hospital');
  await app.tap('Skip flights for now');
  await app.tap('Continue to your details');
  await app.fillDetails();
  await app.toReview();
  await app.send();
  await app.isSent();
});
tc('CB-07', 'unhappy', 'A saved hospital that has left the list is handled', {
  steps: 'Reopen on the flights step when the saved hospital is no longer in the data.', expected: '“Choose a hospital first” appears and Back works.',
}, async ({ app }) => {
  await app.at('flights', { ...heart, hospitalId: 'closed-hospital' });
  await app.sees('Choose a hospital first');
  await app.tap('Back');
  await app.sees('Choose a hospital first');
  await app.tap('Back');
  await app.sees('Cardiology hospitals in India');
});
tc('CB-08', 'edge', 'Consent is asked for again after reopening', {
  steps: 'Tick the agreement on Review, reload and tap Send.', expected: 'The app asks for the tick again and sends nothing.',
}, async ({ app, page }) => {
  await app.at('review', full);
  await app.consent().click();
  await page.waitForTimeout(500);
  await page.reload();
  await app.tap('Send to concierge');
  await app.sees('Tick this box, then press Send.');
  expect(app.requests).toEqual([]);
});

// ---- Settings ----
const openSettings = async (app) => { await app.open(); await app.tap('Settings'); await app.sees('Where patient requests go'); };
tc('SE-01', 'happy', 'Settings shows the version', {
  steps: 'Tap the gear icon.', expected: 'The version number in app.json is shown.',
}, async ({ app }) => {
  await openSettings(app);
  await app.sees(`Version ${require('../app.json').expo.version}`);
});
tc('SE-02', 'unhappy', 'A wrong key or email is refused', {
  steps: 'Enter “12345” as the key and “concierge” as the email, then Save.', expected: 'Both are marked with a message, and “Saved” does not appear.',
}, async ({ app }) => {
  await openSettings(app);
  await app.field('Web3Forms access key').fill('12345');
  await app.field('Concierge email address').fill('concierge');
  await app.tap('Save');
  await app.sees(/Paste the whole key/, 'Enter a full email address.');
  await app.lacks('Saved.');
});
tc('SE-03', 'happy', 'A different key is used for sending', {
  steps: 'Save another valid key, reload the app, then send a request.', expected: 'The request carries the new key.',
}, async ({ app, page }) => {
  const other = '11111111-2222-3333-4444-555555555555';
  await openSettings(app);
  await app.field('Web3Forms access key').fill(other);
  await app.tap('Save');
  await app.sees('Saved.');
  await page.evaluate(([trip, stack]) => {
    localStorage.setItem('trip.v1', JSON.stringify(trip));
    localStorage.setItem('nav.v1', JSON.stringify({ stack, away: null, at: Date.now() }));
  }, [full, STACK]);
  await page.reload();
  await app.send();
  await app.isSent();
  expect(app.requests[0].access_key).toBe(other);
});
tc('SE-04', 'unhappy', 'Clearing the key switches to the patient’s own email app', {
  steps: 'Empty the key, enter a concierge address and Save. Then send a request.', expected: 'The patient’s own email app opens instead of the email service.',
}, async ({ app }) => {
  await app.at('review', full, { store: { 'conciergeEmail.v1': 'concierge@example.com', 'web3formsKey.v1': '' } });
  await expect(app.button('Send from my email app')).toBeVisible({ timeout: 1500 });
});
tc('SE-05', 'happy', '“Clear my details” erases the saved answers', {
  steps: 'With a request part-way, tap “Clear my details” in Settings.', expected: 'The name, contacts and choices are gone from the phone.',
}, async ({ app }) => {
  await app.at('home', full);
  await app.tap('Settings');
  await app.tap('Clear my details');
  await expect(app.button('Details cleared')).toBeDisabled();
  await expect.poll(async () => { const t = await app.saved(); return [t.name, t.email, t.phone, t.hospitalId]; }).toEqual(['', '', '', null]);
  await app.tap('Back');
  await app.lacks('Continue your request');
});
tc('SE-06', 'unhappy', 'After clearing, reopening does not return to an empty request', {
  steps: 'Leave the app on Review. More than 3 hours later, open it, tap “Clear my details” in Settings, close it and open it again.',
  expected: 'The first screen opens. It is not possible to send an empty request.',
}, async ({ app, page, context }) => {
  await app.at('review', full, { nav: { at: Date.now() - 181 * 60e3 } });
  await app.tap('Settings');
  await app.tap('Clear my details');
  await page.waitForTimeout(500);
  const again = await context.newPage();
  await again.goto('/');
  await again.waitForTimeout(800);
  const onReview = await again.getByText('Check and send', { exact: true }).count();
  if (onReview) {
    await again.getByRole('checkbox', { name: /^I agree/ }).click();
    await again.getByRole('button', { name: 'Send to concierge' }).click();
    await again.waitForTimeout(500);
  }
  expect({ openedOnReview: !!onReview, emptyRequestsSent: app.requests.length }).toEqual({ openedOnReview: false, emptyRequestsSent: 0 });
});
tc('SE-07', 'happy', 'Details can be cleared from the first screen', {
  steps: 'With a saved request, tap “Clear my details from this phone” on the first screen. Choose “Keep them”, then do it again and confirm.',
  expected: 'The app asks first. Keeping changes nothing, and confirming erases everything.',
}, async ({ app }) => {
  await app.at('home', full);
  await app.tap('Clear my details from this phone');
  await app.tap('Keep them');
  await app.sees('Continue your request');
  await app.tap('Clear my details from this phone');
  await app.tap('Clear my details');
  await app.lacks('Continue your request', 'Clear my details from this phone');
  await expect.poll(async () => { const t = await app.saved(); return [t.name, t.email, t.phone, t.hospitalId]; }).toEqual(['', '', '', null]);
});
tc('SE-08', 'happy', 'Another email service works without a code change', {
  steps: 'Set sendEndpoint to another service and empty the key, as in concierge.config.json. Send a request.',
  expected: 'The request goes to that service. The app no longer mentions Web3Forms.',
}, async ({ app, context }) => {
  const own = 'https://requests.example.com/send';
  // Changes the two settings inside the built app, as a rebuild with a new config would.
  await context.route(/index-\w+\.js/, async (route) => {
    const res = await route.fetch();
    const code = await res.text();
    expect(code).toContain('https://api.web3forms.com/submit');
    await route.fulfill({ response: res, body: code.replaceAll('https://api.web3forms.com/submit', own).replaceAll(KEY, '') });
  });
  const got = [];
  await context.route(own, (route) => {
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    got.push(route.request().postDataJSON());
    return route.fulfill({ status: 200, contentType: 'application/json', headers, body: '{"success":true}' });
  });
  await app.at('review', full);
  await app.lacks(/Web3Forms/);
  await app.send();
  await app.isSent();
  expect(got).toHaveLength(1);
  expect(got[0]['Full name']).toBe(patient.name);
  expect(got[0]).not.toHaveProperty('access_key');
  expect(app.requests).toEqual([]);
});
