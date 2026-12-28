// Shared set-up. Every outside site is replaced by a stand-in, so no test can email the concierge.
const base = require('playwright/test');
const data = require('../data/hospitals.json');

const { expect } = base;
const FORMS = 'https://api.web3forms.com/submit';
const KEY = '545c90a9-02dc-4482-b499-350b3a09ba8a'; // public by design, see ../README.md

const patient = {
  name: 'Ada Test Okafor', age: '54', email: 'ada.test@example.com', homeCountry: 'NG',
  city: 'Lagos', address: '12 Sample Street, Ikeja', phone: '0803 123 4567',
};
const emptyTrip = {
  specialty: null, country: null, hospitalId: null, doctor: null, fromAirport: null, departDate: null, returnDate: null,
  travellers: 2, flightNote: '', stayType: null, stayBudget: null, stayNote: '', forSomeoneElse: false, carerName: '',
  carerRelation: '', name: '', age: '', email: '', homeCountry: '', city: '', address: '', phone: '', whatsappSame: true,
  whatsapp: '', contactBy: 'WhatsApp', medicalNote: '', consent: false, sentRef: '',
};
const heart = { specialty: 'cardiology', country: 'IN', hospitalId: 'medanta-gurugram' };
const full = { ...heart, ...patient };
const STACK = ['home', 'destination', 'hospitals', 'hospital', 'flights', 'stay', 'details', 'review'];
const upTo = (screen) => STACK.slice(0, STACK.indexOf(screen) + 1);

const pad = (n) => String(n).padStart(2, '0');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** A day in a coming month, as the app stores it and as it shows it. */
const future = (monthsAhead, day) => {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth() + monthsAhead, day);
  return { iso: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(day)}`, shown: `${day} ${MONTHS[d.getMonth()]} ${d.getFullYear()}` };
};

class App {
  constructor(page, context) {
    this.page = page;
    this.context = context;
    this.requests = []; // what the email service was sent
    this.outside = []; // every other outside address opened
    this.links = []; // tel: and mailto: links
    this.errors = [];
    this.service = { status: 200, body: '{"success":true}' };
    page.on('pageerror', (e) => this.errors.push(String(e)));
    page.on('console', (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && this.errors.push(m.text()));
  }

  async start() {
    const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
    await this.context.route(/^https?:\/\/(?!localhost)/, async (route) => {
      const req = route.request();
      if (!req.url().startsWith(FORMS)) {
        this.outside.push(req.url());
        return route.fulfill({ status: 200, contentType: 'text/html', body: '<title>Stand-in</title>Stand-in for an outside site' });
      }
      if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
      this.requests.push(req.postDataJSON());
      if (this.service === 'offline') return route.abort('internetdisconnected');
      if (this.service === 'silent') return undefined; // never answers
      if (this.service.delay) await new Promise((r) => setTimeout(r, this.service.delay));
      return route.fulfill({ status: this.service.status, contentType: 'application/json', headers: cors, body: this.service.body });
    });
    const cdp = await this.context.newCDPSession(this.page);
    await cdp.send('Page.enable');
    cdp.on('Page.frameRequestedNavigation', (e) => /^(tel|mailto):/.test(e.url) && this.links.push(e.url));
  }

  async open() {
    await this.page.goto('/');
    await expect(this.page.locator('#root')).not.toBeEmpty();
  }

  /** Opens the app part-way through a request, as if the person had just been on `screen`. */
  async at(screen, trip = {}, extra = {}) {
    const store = {
      'trip.v1': JSON.stringify({ ...emptyTrip, ...trip }),
      'nav.v1': JSON.stringify({ stack: upTo(screen), away: null, at: Date.now(), ...extra.nav }),
      ...extra.store,
    };
    // Only on the first load, so that a reload in a test sees what the app itself saved.
    await this.page.addInitScript((s) => {
      if (sessionStorage.getItem('seeded')) return;
      sessionStorage.setItem('seeded', '1');
      for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
    }, store);
    await this.open();
  }

  saved() { return this.page.evaluate(() => JSON.parse(localStorage.getItem('trip.v1') ?? 'null')); }
  text(t, o) { return this.page.getByText(t, o); }
  button(name, o = {}) { return this.page.getByRole('button', { name, ...o }); }
  field(label) { return this.page.getByLabel(label, { exact: true }); }
  async sees(...texts) { for (const t of texts) await expect(this.text(t).first()).toBeVisible(); }
  async lacks(...texts) { for (const t of texts) await expect(this.text(t)).toHaveCount(0); }
  async onStep(n) { await expect(this.text(`${n} of 7`, { exact: true })).toBeVisible(); }
  tap(name, exact = true) { return this.button(name, { exact }).first().click(); }

  /** For a button in an open panel, when the screen behind has one with the same name. */
  tapInPanel(name) { return this.button(name, { exact: true }).last().click(); }

  async chooseSpecialty(plain) { await this.button(new RegExp(`^${plain}`)).last().click(); await this.onStep(2); }
  async chooseCountry(name) { await this.button(new RegExp(`^${name}`)).click(); await this.onStep(3); }
  async chooseHospital(name) { await this.button(new RegExp(name)).first().click(); await expect(this.button('Choose this hospital')).toBeVisible(); }
  async pick(label, option) {
    await this.button(new RegExp(`^${label}:`)).click();
    await this.button(new RegExp(`^${option.replace(/[()]/g, '\\$&')}`)).last().click();
  }
  async pickDate(label, shown) {
    await this.button(new RegExp(`^${label}:`)).click();
    const day = this.button(shown, { exact: true });
    for (let i = 0; i < 14 && !(await day.count()); i++) await this.tap('Next month');
    await day.click();
  }
  async fillDetails(p = {}) {
    const v = { ...patient, ...p };
    await this.field('Patient’s full name').fill(v.name);
    await this.pick('Country you live in', v.country ?? 'Nigeria');
    await this.field('Town or city').fill(v.city);
    await this.field('Address').fill(v.address);
    await this.field('Email address').fill(v.email);
    await this.field('Telephone number').fill(v.phone);
  }
  toReview() { return this.tap('Next: check and send'); }
  consent() { return this.page.getByRole('checkbox', { name: /^I agree/ }); }
  async send() { await this.consent().click(); await this.tap('Send to concierge'); }
  async isSent() { await expect(this.text('Your request is with the concierge')).toBeVisible(); }
  /** Follows a "look" button to its outside site and returns the address opened. */
  async visit(button, site) {
    await this.tap(button);
    const [tab] = await Promise.all([this.context.waitForEvent('page'), this.tap(`Open ${site}`)]);
    await tab.waitForLoadState();
    const url = new URL(tab.url());
    await tab.close();
    return url;
  }
  /** Taps something that opens an outside site straight away. */
  async opens(locator) {
    const [tab] = await Promise.all([this.context.waitForEvent('page'), locator.click()]);
    await tab.waitForLoadState();
    return new URL(tab.url());
  }
  /** Value shown on the Review screen beside a label. */
  row(label) { return this.page.getByText(label, { exact: true }).last().locator('xpath=following-sibling::*[1]'); }
}

const test = base.test.extend({
  app: async ({ page, context }, use) => {
    const app = new App(page, context);
    await app.start();
    await use(app);
    // A crash or an error in the console fails any case, whatever else it checked.
    expect(app.errors, 'errors reported by the page').toEqual([]);
  },
});

/** One test case: what is written here is also what TEST-CASES.md lists. */
const tc = (id, kind, title, { steps, expected, known }, run) =>
  test(`${id} ${title}`, { annotation: Object.entries({ kind, steps, expected, known }).filter(([, d]) => d).map(([type, description]) => ({ type, description })) }, run);

module.exports = { tc, test, expect, data, patient, heart, full, future, emptyTrip, STACK, KEY, App };
