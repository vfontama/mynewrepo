// Accessibility, screen sizes, weak connections and privacy.
const { tc, expect, heart, full, STACK } = require('./helpers');
const axe = require('axe-core').source;

const setScreen = async (app, screen, trip = full) => {
  await app.page.evaluate(([stack, t]) => {
    localStorage.setItem('trip.v1', JSON.stringify({ ...JSON.parse(localStorage.getItem('trip.v1') ?? '{}'), ...t }));
    localStorage.setItem('nav.v1', JSON.stringify({ stack, away: null, at: stack.length > 1 ? Date.now() : 0 }));
    history.replaceState(null, '');
  }, [STACK.slice(0, STACK.indexOf(screen) + 1), trip]);
  await app.page.reload();
  await expect(app.page.getByRole('heading').first()).toBeVisible();
};

tc('SC-01', 'happy', 'No sideways scrolling on any screen size', {
  steps: 'Open all eight main screens at widths of 320, 360, 390, 430 and 768 pixels.', expected: 'Nothing runs off the side of the screen.',
}, async ({ app, page }) => {
  await app.at('home', full);
  const wide = [];
  for (const screen of STACK) {
    await setScreen(app, screen);
    for (const width of [320, 360, 390, 430, 768]) {
      await page.setViewportSize({ width, height: 740 });
      await page.waitForTimeout(60);
      const over = await page.evaluate(() => [...document.querySelectorAll('#root *')].filter((e) => {
        const s = getComputedStyle(e);
        return /auto|scroll/.test(s.overflowY) && !/auto|scroll/.test(s.overflowX.replace('hidden', '')) && e.scrollWidth > e.clientWidth + 1;
      }).length + (document.documentElement.scrollWidth > innerWidth ? 1 : 0));
      if (over) wide.push(`${screen} at ${width}`);
    }
  }
  expect(wide).toEqual([]);
});
tc('SC-02', 'unhappy', 'A failed send is still usable on a small phone', {
  steps: 'On a 320 by 568 screen, send while the service is down.', expected: 'The message, the tick box and the Send button all fit on the screen.',
}, async ({ app, page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await app.at('review', full);
  app.service = { status: 500, body: '{}' };
  await app.send();
  await expect(app.text(/Your request was not sent/)).toBeInViewport({ ratio: 1 });
  await expect(app.consent()).toBeInViewport({ ratio: 1 });
  await expect(app.button('Send to concierge')).toBeInViewport({ ratio: 1 });
});
tc('SC-03', 'edge', 'On a computer the app stays in a phone-width column', {
  steps: 'Open the app on a 1,280-pixel-wide screen.', expected: 'The content is no wider than 520 pixels.',
}, async ({ app, page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await app.at('stay', full);
  const box = await app.button('Continue to your details').boundingBox();
  expect(box.width).toBeLessThanOrEqual(520);
  expect(Math.abs(box.x + box.width / 2 - 640)).toBeLessThan(10);
});
tc('AC-01', 'unhappy', 'Screen readers are told whether a box is ticked', {
  steps: 'Tick the agreement on Review and read what a screen reader is given.', expected: 'The box is announced as unticked, then ticked.', known: 'K3',
}, async ({ app }) => {
  await app.at('review', full);
  await expect(app.consent()).toHaveAttribute('aria-checked', 'false', { timeout: 1000 });
  await app.consent().click();
  await expect(app.consent()).toHaveAttribute('aria-checked', 'true', { timeout: 1000 });
});
tc('AC-02', 'unhappy', 'Screen readers are told which option is chosen', {
  steps: 'Choose Hotel on step 5 and read what a screen reader is given.', expected: 'Hotel is announced as selected or pressed.', known: 'K3',
}, async ({ app }) => {
  await app.at('stay', full);
  await app.tap('Hotel');
  await app.page.waitForTimeout(200);
  const a = await app.button('Hotel', { exact: true }).evaluate((e) => e.getAttribute('aria-pressed') ?? e.getAttribute('aria-selected'));
  expect(a).toBe('true');
});
tc('AC-03', 'happy', 'Automatic accessibility check', {
  steps: 'Run the axe checker (WCAG 2.2 A and AA rules) on all eight main screens.', expected: 'No serious or critical problems.',
}, async ({ app, page }) => {
  await app.at('home', full);
  const found = {};
  for (const screen of STACK) {
    await setScreen(app, screen);
    await page.evaluate(axe);
    const bad = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })).violations
      .filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => `${v.id} (${v.nodes.length}): ${v.nodes[0].html.slice(0, 160)}`));
    if (bad.length) found[screen] = bad;
  }
  expect(found).toEqual({});
});
tc('AC-04', 'happy', 'The app can be used from a keyboard', {
  steps: 'Without touching the screen, use Tab and Enter to choose a specialty and a country. Open the airport list and close it with Escape.',
  expected: 'Every action works from the keyboard.',
}, async ({ app, page }) => {
  await app.open();
  const reach = async (pattern) => {
    for (let i = 0; i < 60; i++) {
      await page.keyboard.press('Tab');
      if (pattern.test(await page.evaluate(() => document.activeElement.getAttribute('aria-label') ?? document.activeElement.innerText ?? ''))) return page.keyboard.press('Enter');
    }
    throw new Error(`Could not reach ${pattern} with Tab`);
  };
  await reach(/^Heart/);
  await app.onStep(2);
  await reach(/^India/);
  await app.onStep(3);
  await reach(/^Medanta/);
  await reach(/^Choose this hospital/);
  await app.onStep(4);
  await reach(/^Flying from/);
  await expect(app.field('City or country')).toBeVisible();
  await page.waitForTimeout(600); // the panel slides in first
  await page.keyboard.press('Escape');
  await expect(app.field('City or country')).toHaveCount(0);
});
tc('AC-05', 'edge', 'Buttons are big enough to tap', {
  steps: 'Measure every button on the eight main screens, and the X that clears a search.', expected: 'Each is at least 44 pixels high and wide.',
}, async ({ app, page }) => {
  await app.at('home', full);
  const small = new Set();
  for (const screen of STACK) {
    await setScreen(app, screen);
    if (screen === 'home') await app.field('Try “knee” or “cancer”').fill('heart');
    for (const s of await page.getByRole('button').or(page.getByRole('link')).or(page.getByRole('checkbox')).evaluateAll((els) => els.filter((e) => e.offsetParent)
      .map((e) => { const r = e.getBoundingClientRect(); return r.width < 43.5 || r.height < 43.5 ? `${e.getAttribute('aria-label') ?? e.innerText}: ${Math.round(r.width)}x${Math.round(r.height)}` : ''; }).filter(Boolean))) small.add(`${screen}: ${s}`);
  }
  expect([...small]).toEqual([]);
});
tc('NW-01', 'unhappy', 'The app still opens when its fonts cannot load', {
  steps: 'Open the app with the font files blocked.', expected: 'The first screen appears in the phone’s own font.',
}, async ({ app, context }) => {
  await context.route(/\.ttf/, (r) => r.abort());
  await app.open();
  await app.sees('What do you need treatment for?');
  app.errors.length = 0; // a blocked font is reported in the console, which is expected here
});
tc('NW-02', 'unhappy', 'Losing the connection part-way does not lose the request', {
  steps: 'Load the app, go offline, complete steps 1 to 7 and send. Reconnect and send again.',
  expected: 'Every step works offline. Sending fails with a clear message, then succeeds.',
}, async ({ app, context }) => {
  await app.open();
  await context.setOffline(true);
  app.service = 'offline';
  await app.chooseSpecialty('Heart');
  await app.chooseCountry('Turkey');
  await app.chooseHospital('Koç');
  await app.tap('Choose this hospital');
  await app.tap('Skip flights for now');
  await app.tap('Continue to your details');
  await app.fillDetails();
  await app.toReview();
  await app.send();
  await app.sees(/Your request was not sent/);
  await context.setOffline(false);
  app.service = { status: 200, body: '{"success":true}' };
  await app.tap('Send to concierge');
  await app.isSent();
});
tc('PR-01', 'happy', 'Nothing leaves the phone before Send', {
  steps: 'Complete steps 1 to 7 without opening an outside site, and watch all traffic.', expected: 'The app contacts no outside service until Send is pressed.',
}, async ({ app }) => {
  await app.at('details', heart);
  await app.fillDetails();
  await app.toReview();
  await app.onStep(7);
  await app.page.waitForTimeout(500);
  expect([...app.outside, ...app.requests]).toEqual([]);
});
