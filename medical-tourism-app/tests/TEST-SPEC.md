# Safiri Health: test spec

| | |
| --- | --- |
| Covers | Safiri Health web app, version 1.2.0, built in `/docs`. It goes live at <https://vfontama.github.io/mynewrepo/> when merged. |
| Written | 28 December 2026, updated the same day for version 1.2.0 |
| Test cases | [TEST-CASES.md](TEST-CASES.md): 143 cases (63 happy paths, 58 unhappy paths, 22 edge cases) |
| Latest results | [results.html](results.html) |

## 1. What the tests must show

1. A patient or carer can go from choosing a specialty to a sent request without help.
2. The concierge receives exactly what the patient saw on the Review screen, and can reply.
3. The app never says a request was sent when it wasn't, and never sends one without consent.
4. Mistakes, bad connections and interruptions are handled clearly, and answers are not lost.
5. Hospital details on screen match the hospital data.

## 2. Kinds of test case

| Type | Meaning | Example |
| --- | --- | --- |
| Happy | The person does what we expect and everything works | Search a return flight from Lagos to Delhi |
| Unhappy | Something is wrong: a mistake, a failure or an interruption | The email service is down when the patient presses Send |
| Edge | An allowed but unusual situation, or a limit | Nine travellers, or a trip across New Year |

Expected results come from the app's specification. Where it says nothing, they follow what a patient would reasonably expect. These cases are a judgement, and the owner may decide the current behaviour is fine: HP-11, FL-14, DT-18, RV-19, SP-08, HL-09, HL-10.

## 3. Coverage

| What the app must do | Cases |
| --- | --- |
| Choose a medical specialty | SP-01 to SP-08 |
| Choose India, Turkey, China or South Africa | DE-01 to DE-04 |
| See the right hospitals, search, filter and rank them | HL-01 to HL-11 |
| Show contact details and ratings, and contact the hospital | HP-01 to HP-14 |
| Find doctors | HP-08, HP-09, HP-10, HP-13 |
| Search flights | FL-01 to FL-14 |
| Search accommodation near the hospital | ST-01 to ST-08 |
| Come back easily, and be told not to book yet | FL-10, FL-11, FL-12, ST-08 |
| Collect the patient's and carer's details | DT-01 to DT-21 |
| Email a complete request to the concierge | RV-01 to RV-21, CF-01 to CF-04 |
| Change where requests go | SE-02, SE-03, SE-04, SE-08, RV-17 |
| Continue a request later, and erase details | CB-01 to CB-08, SE-05 to SE-07 |
| Work on iPhone and Android screens | SC-01 to SC-03, and every screen case runs at both sizes |
| Be usable by people with disabilities | AC-01 to AC-05 |
| Cope with weak connections | NW-01, NW-02, RV-05 to RV-11 |
| Keep details private until Send | PR-01, RV-04, RE-04 |
| Hold sound hospital data | DA-01 to DA-06 |
| Be published correctly | RE-01 to RE-05 |

Two cases check large sets rather than samples. HL-01 opens the hospital list for all 78 combinations of specialty and country that have hospitals. HP-01 opens all 66 hospital pages.

## 4. How the tests run

- **Browser:** Chrome, driven by Playwright, at Pixel 7 and iPhone 14 screen sizes, with the clock set to Lagos time. The iPhone runs use Chrome, not Safari.
- **Build:** the files in `/docs`, which GitHub Pages serves. RE-02 checks that the live site is the same build.
- **Email service:** always a stand-in. No test sends a real request, so none can reach the concierge's inbox or use up the monthly allowance.
- **Outside sites:** always stand-ins. The tests check the address that opens, not what the site shows.
- **Patients:** made up.
- **Starting point:** some cases start part-way through a request by loading saved answers. RV-01, RV-02 and NW-02 go through every step from the first screen.

A case passes only if the expected result appears at both screen sizes and the page reports no errors.

## 5. How failures are graded

| Importance | Meaning |
| --- | --- |
| High | The concierge can't act on the request or reach the patient. Fix before real patients use the app. |
| Medium | A patient could be misled, blocked or give up, but there is a way round. |
| Low | An annoyance, or something only testers meet. |

A release needs at least 95% of cases passing and no failed High case. Failures stay in the results until the app is fixed. Expected results are not loosened to make a case pass.

Three cases were adjusted for version 1.2.0, with the same expected results: SE-01 reads the new version number, HP-01 reads the contact rows from the screen, and HP-10 now taps “Choose this hospital”, because opening a page no longer chooses it.

## 6. Not covered

| Gap | How to cover it |
| --- | --- |
| Real iPhones and Android phones, and Safari | Go through RV-01 and FL-12 by hand on one of each |
| Delivery of real emails | Send one made-up request from the live address and check the inbox |
| Whether hospitals' numbers, emails and web pages work | Call or message each hospital |
| What Google Flights, Google Hotels, Airbnb and Booking.com show | Open each once from the app and compare the dates and place |
| App Store and Google Play versions | They have not been built |
| Many people using the app at once | Not needed yet: the app is static files, and the email service sets its own limit |
| Whether patients find it easy | Watch a few patients and carers use it |

## 7. Run them again

Needs Node 22, Python 3 and, for RE-01, `npm ci` in `medical-tourism-app` first.

```bash
cd medical-tourism-app/tests
npm install
npx playwright install chromium
npm test            # about 90 seconds
npm run docs        # rewrites TEST-CASES.md and results.html
```

- After changing the app, run `npm run build:web` first, because the tests use the built files. RE-02 then fails until the new build is published.
- `npm run docs` stops if a failed case has no plain-English explanation in `findings.json`, or if a case listed there now passes. Update that file to match.
- To run one case: `npx playwright test -g RV-15`.
