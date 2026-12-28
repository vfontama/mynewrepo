// Steps 4 and 5: flights and stay.
const { tc, expect, heart, full, future } = require('./helpers');

const go = future(1, 10);
const home = future(1, 24);
const dated = { ...full, fromAirport: 'LOS', departDate: go.iso, returnDate: home.iso };
const seeFlights = 'See flights and prices';

// ---- Flights ----
tc('FL-01', 'happy', 'Search a return flight', {
  steps: 'Choose Lagos, a leaving date and a return date. Tap “See flights and prices”, then open Google Flights.',
  expected: 'Google Flights opens for a round trip from LOS to DEL on those dates.',
}, async ({ app }) => {
  await app.at('flights', heart);
  await app.pick('Flying from', 'Lagos (LOS)');
  await app.pickDate('Leaving', go.shown);
  await app.pickDate('Returning', home.shown);
  const url = await app.visit(seeFlights, 'Google Flights');
  expect(url.host + url.pathname).toBe('www.google.com/travel/flights/search');
  expect(url.searchParams.get('q')).toBe(`Round trip flights from LOS to DEL on ${go.iso} returning ${home.iso}`);
});
tc('FL-02', 'happy', 'Search with no return date', {
  steps: 'Choose Nairobi and a leaving date, and tick “I don’t know my return date yet”. Open Google Flights.',
  expected: 'A one-way search opens. The request later says “Open return”.',
}, async ({ app }) => {
  await app.at('flights', { ...full });
  await app.pick('Flying from', 'Nairobi (NBO)');
  await app.pickDate('Leaving', go.shown);
  await app.page.getByRole('checkbox').click();
  const url = await app.visit(seeFlights, 'Google Flights');
  expect(url.searchParams.get('q')).toBe(`One-way flights from NBO to DEL on ${go.iso}`);
  await app.tapInPanel('Continue to your stay');
  await app.tap('Continue to your details');
  await app.toReview();
  await expect(app.row('Returning')).toHaveText('Open return');
});
tc('FL-03', 'unhappy', 'Searching flights with nothing filled in', {
  steps: 'Tap “See flights and prices” straight away.',
  expected: 'Three messages say what to choose. No outside site opens.',
}, async ({ app }) => {
  await app.at('flights', heart);
  await app.tap(seeFlights);
  await app.sees('Choose the airport you will leave from.', 'Choose the day you want to leave.', 'Choose a return date, or tick the box below.');
  await expect(app.button('Open Google Flights')).toHaveCount(0);
  expect(app.outside).toEqual([]);
});
tc('FL-04', 'unhappy', 'Searching flights without a return date or the box ticked', {
  steps: 'Choose an airport and leaving date only, then search.',
  expected: 'Only the return date message appears, and nothing opens.',
}, async ({ app }) => {
  await app.at('flights', heart);
  await app.pick('Flying from', 'Lagos (LOS)');
  await app.pickDate('Leaving', go.shown);
  await app.tap(seeFlights);
  await app.sees('Choose a return date, or tick the box below.');
  await app.lacks('Choose the airport you will leave from.', 'Choose the day you want to leave.');
  await expect(app.button('Open Google Flights')).toHaveCount(0);
});
tc('FL-05', 'unhappy', 'Past dates cannot be chosen', {
  steps: 'Set the phone’s date to 15 June 2027 and open the leaving calendar.',
  expected: '14 June is disabled, 15 June can be tapped, and the calendar cannot go back to May.',
}, async ({ app, page }) => {
  await page.clock.install({ time: new Date('2027-06-15T10:00:00+01:00') });
  await app.at('flights', heart, { nav: { at: Date.parse('2027-06-15T10:00:00+01:00') } });
  await app.button(/^Leaving:/).click();
  await expect(app.button('14 Jun 2027', { exact: true })).toBeDisabled();
  await expect(app.button('15 Jun 2027', { exact: true })).toBeEnabled();
  await expect(app.button('Previous month')).toBeDisabled();
});
tc('FL-06', 'unhappy', 'Return must be after leaving', {
  steps: 'Choose the 10th to leave and open the return calendar.', expected: 'The 9th and 10th are disabled. The 11th can be tapped.',
}, async ({ app }) => {
  await app.at('flights', { ...heart, departDate: go.iso });
  await app.page.getByRole('checkbox').click(); // a saved trip with no return date starts with the box ticked
  await app.button(/^Returning:/).click();
  for (const [day, on] of [[9, false], [10, false], [11, true]]) await expect(app.button(future(1, day).shown, { exact: true })).toBeEnabled({ enabled: on });
});
tc('FL-07', 'edge', 'Moving the leaving date past the return clears the return', {
  steps: 'Choose 10th to 24th, then change leaving to the 26th.', expected: 'The return date is emptied, so an impossible trip cannot be sent.',
}, async ({ app }) => {
  await app.at('flights', dated);
  await app.pickDate('Leaving', future(1, 26).shown);
  await expect(app.button('Returning: Choose a date')).toBeVisible();
});
tc('FL-08', 'edge', 'Travellers stay between 1 and 9', {
  steps: 'Tap minus until it stops, then plus until it stops.', expected: 'It starts at 2, stops at 1 and stops at 9.',
}, async ({ app }) => {
  await app.at('flights', heart);
  const fewer = app.button('Fewer travellers');
  const more = app.button('More travellers');
  await expect(app.text('2', { exact: true })).toBeVisible();
  await fewer.click();
  await expect(app.text('1', { exact: true })).toBeVisible();
  await expect(fewer).toBeDisabled();
  for (let i = 0; i < 8; i++) await more.click();
  await expect(app.text('9', { exact: true })).toBeVisible();
  await expect(more).toBeDisabled();
});
tc('FL-09', 'happy', 'Find an airport by city or country', {
  steps: 'In the airport list, search for “Douala”, “kenya” and “Atlantis”.',
  expected: 'Douala is found, Kenya lists three airports, and Atlantis says nothing matches.',
}, async ({ app }) => {
  await app.at('flights', heart);
  await app.button(/^Flying from:/).click();
  const search = app.field('City or country');
  await search.fill('Douala');
  await expect(app.button(/^Douala \(DLA\)/)).toBeVisible();
  await search.fill('kenya');
  await expect(app.button(/\([A-Z]{3}\)/)).toHaveCount(3);
  await search.fill('Atlantis');
  await app.sees('Nothing matches “Atlantis”.');
});
tc('FL-10', 'happy', 'Patients are told to look, not book', {
  steps: 'Fill in the flight form and tap “See flights and prices”. Close the panel instead of opening the site.',
  expected: 'The panel says not to book or pay yet and how to come back. Closing it opens nothing.',
}, async ({ app }) => {
  await app.at('flights', dated);
  await app.tap(seeFlights);
  await app.sees(/Please don’t book or pay yet/, /To come back, close that tab/);
  await app.button('Close').last().click();
  await app.lacks(/Please don’t book or pay yet/);
  expect(app.outside).toEqual([]);
});
tc('FL-11', 'happy', 'Welcome back after looking at flights', {
  steps: 'Open Google Flights and return. Note “Ethiopian ET900” and continue.',
  expected: '“Welcome back” is waiting. The note is saved and step 5 opens.',
}, async ({ app }) => {
  await app.at('flights', dated);
  await app.visit(seeFlights, 'Google Flights');
  await app.sees('Welcome back');
  await app.field('Flight you liked').last().fill('Ethiopian ET900');
  await app.tapInPanel('Continue to your stay');
  await app.onStep(5);
  await expect.poll(async () => (await app.saved()).flightNote).toBe('Ethiopian ET900');
});
tc('FL-12', 'unhappy', 'Welcome back survives the phone closing the page', {
  steps: 'Open Google Flights. Reload the app, as a phone does when short of memory.',
  expected: '“Welcome back” still appears on step 4, with the dates kept.',
}, async ({ app, page }) => {
  await app.at('flights', dated);
  await app.visit(seeFlights, 'Google Flights');
  await page.reload();
  await app.sees('Welcome back');
  await app.tap('Keep looking');
  await app.lacks('Welcome back');
  await app.onStep(4);
  await expect(app.button(`Leaving: ${go.shown}`)).toBeVisible();
});
tc('FL-13', 'edge', 'Dates across New Year and in a leap year', {
  steps: 'On 31 December 2027, choose 1 January 2028 to leave. Then open February 2028 for the return.',
  expected: '1 January 2028 can be chosen, and February 2028 has a 29th but no 30th.',
}, async ({ app, page }) => {
  const now = Date.parse('2027-12-31T12:00:00+01:00');
  await page.clock.install({ time: now });
  await app.at('flights', heart, { nav: { at: now } });
  await app.pickDate('Leaving', '1 Jan 2028');
  await app.button(/^Returning:/).click();
  await app.tap('Next month');
  await expect(app.button('29 Feb 2028', { exact: true })).toBeVisible();
  await expect(app.button('30 Feb 2028', { exact: true })).toHaveCount(0);
});
tc('FL-14', 'unhappy', 'Old travel dates are not used after they have passed', {
  steps: 'Save a trip leaving on 10 June 2027. Come back on 20 June, continue, and search flights.',
  expected: 'The app asks for a new leaving date instead of searching for a day that has gone.',
}, async ({ app, page }) => {
  const now = Date.parse('2027-06-20T10:00:00+01:00');
  await page.clock.install({ time: now });
  await app.at('flights', { ...full, fromAirport: 'LOS', departDate: '2027-06-10', returnDate: '2027-06-18' }, { nav: { at: now - 10 * 86400e3 } });
  await app.button(/^Continue your request/).click();
  await app.onStep(4);
  await app.tap(seeFlights);
  await expect(app.button('Open Google Flights'), 'search offered for a past date').toHaveCount(0);
});

// ---- Stay ----
tc('ST-01', 'happy', 'Lodging type and budget reach the request', {
  steps: 'Choose Serviced apartment and $40 to $80, then go to Review.', expected: 'Both are shown under Accommodation.',
}, async ({ app }) => {
  await app.at('stay', full);
  await app.tap('Serviced apartment');
  await app.tap('$40 to $80');
  await app.tap('Continue to your details');
  await app.toReview();
  await expect(app.row('Type of stay')).toHaveText('Serviced apartment');
  await expect(app.row('Budget per night')).toHaveText('$40 to $80');
});
tc('ST-02', 'edge', 'A lodging choice can be changed or removed', {
  steps: 'Tap Hotel, then Guest house, then Guest house again.', expected: 'Only one is ever chosen, and the last tap removes it.',
}, async ({ app }) => {
  await app.at('stay', full);
  await app.tap('Hotel');
  await expect.poll(async () => (await app.saved()).stayType).toBe('Hotel');
  await app.tap('Guest house');
  await expect.poll(async () => (await app.saved()).stayType).toBe('Guest house');
  await app.tap('Guest house');
  await expect.poll(async () => (await app.saved()).stayType).toBe(null);
});
tc('ST-03', 'happy', 'Google Hotels searches near the hospital', {
  steps: 'Tap “Hotels near the hospital on Google” and open it.', expected: 'The search names the hospital, city and country.',
}, async ({ app }) => {
  await app.at('stay', dated);
  const url = await app.visit('Hotels near the hospital on Google', 'Google Hotels');
  expect(url.searchParams.get('q')).toBe('hotels near Medanta - The Medicity, Gurugram, India');
});
tc('ST-04', 'happy', 'Airbnb opens with dates and guests filled in', {
  steps: 'With dates and 2 travellers set, open Airbnb.', expected: 'The address holds the hospital area, both dates and 2 adults.',
}, async ({ app }) => {
  await app.at('stay', dated);
  const url = await app.visit('Airbnb near the hospital', 'Airbnb');
  expect(url.host).toBe('www.airbnb.com');
  expect(decodeURIComponent(url.pathname)).toContain('Gurugram, India');
  expect(Object.fromEntries(url.searchParams)).toEqual({ adults: '2', checkin: go.iso, checkout: home.iso });
});
tc('ST-05', 'happy', 'Booking.com opens for the city with dates and guests', {
  steps: 'With dates and 3 travellers set, open Booking.com.', expected: 'The search is for Gurugram, India, with both dates and 3 adults.',
}, async ({ app }) => {
  await app.at('stay', { ...dated, travellers: 3 });
  const url = await app.visit('Booking.com in Gurugram', 'Booking.com');
  expect(Object.fromEntries(url.searchParams)).toEqual({ ss: 'Gurugram, India', group_adults: '3', no_rooms: '1', checkin: go.iso, checkout: home.iso });
});
tc('ST-06', 'edge', 'Airbnb is not offered for China', {
  steps: 'Open step 5 for a hospital in Beijing.', expected: 'Google and Booking.com are offered. Airbnb is not.',
}, async ({ app }) => {
  await app.at('stay', { specialty: 'cardiology', country: 'CN', hospitalId: 'pumch-beijing' });
  await expect(app.button('Booking.com in Beijing')).toBeVisible();
  await expect(app.button(/Airbnb/)).toHaveCount(0);
});
tc('ST-07', 'unhappy', 'Lodging search without dates', {
  steps: 'Skip flights, then open Booking.com.', expected: 'The search opens without dates, and the app says to set them on the site.',
}, async ({ app }) => {
  await app.at('stay', heart);
  await app.sees('Set your dates on the site that opens.');
  const url = await app.visit('Booking.com in Gurugram', 'Booking.com');
  expect(url.searchParams.has('checkin')).toBe(false);
});
tc('ST-08', 'unhappy', 'Welcome back after lodging survives a reload', {
  steps: 'Open Booking.com, reload the app, note “Hotel Sample” and continue.', expected: '“Welcome back” is shown, the note is saved and step 6 opens.',
}, async ({ app, page }) => {
  await app.at('stay', dated);
  await app.visit('Booking.com in Gurugram', 'Booking.com');
  await page.reload();
  await app.sees('Welcome back');
  await app.field('Place you liked').last().fill('Hotel Sample');
  await app.tapInPanel('Continue to your details');
  await app.onStep(6);
  await expect.poll(async () => (await app.saved()).stayNote).toBe('Hotel Sample');
});
