# Safiri Health: product and technical specification

| | |
| --- | --- |
| Describes | App version 1.1.0, as merged to `main` on 25 December 2026 |
| Spec written | 28 December 2026 |
| Live address | <https://vfontama.github.io/mynewrepo/> |
| Status | Working test version. Not ready for real patients (see [section 10](#10-before-real-patients-use-it)) |

"Safiri Health" is a working name. This document says what the app must do, how it does it today, and what is missing. Where something is a proposal and not yet agreed, it says so. When behaviour changes, update this file in the same pull request.

## 1. Purpose

Patients in African countries who need planned treatment abroad have to piece together hospitals, contacts, flights and lodging from many sites. The app takes them from "I need heart treatment" to a complete request in a concierge's inbox, in one sitting on a phone.

**The concierge is the centre of the product.** Patients research and state preferences. They do not book anything until the concierge has spoken to them and confirmed the hospital dates.

### Users

| User | Needs |
| --- | --- |
| Patient, first in Nigeria, Cameroon and Kenya | Find a credible hospital, contact it, get help planning the trip |
| Carer (family or friend) | Do the same on the patient's behalf, giving both names |
| Concierge team | Receive one complete, readable request per patient and be able to reply |

### Not in scope

- Booking or paying for flights, lodging or treatment
- Medical advice, triage or emergencies. The first screen tells people in an emergency to go to their nearest hospital.
- User accounts, or tracking a request after it is sent

## 2. Requirements

"Met" means the behaviour is in version 1.1.0.

| ID | Requirement | Status |
| --- | --- | --- |
| R1 | Choose a medical specialty | Met: 20 specialties |
| R2 | Choose India, Turkey, China or South Africa | Met |
| R3 | See hospitals with that specialty in that country | Met: 66 hospitals |
| R4 | Find the best **doctors** as well as hospitals | **Partly met:** 1 hospital has named doctors (5 people), and 7 link to their own doctor search |
| R5 | Show name, address, email, telephone and WhatsApp, and contact the hospital from each | Met where the hospital publishes the detail. Coverage is in [section 5](#5-hospital-data). |
| R6 | Show ratings for each hospital | **Partly met:** 40 have a score, 9 more have a national ranking, 17 have neither |
| R7 | Search flights with a good flight system | Met: opens Google Flights with the route and dates |
| R8 | Search for accommodation near the hospital | Met: Google Hotels, Airbnb and Booking.com |
| R9 | Return easily to the workflow after looking at flights or lodging | Met |
| R10 | Discourage booking before the concierge confirms | Met in our own screens. The outside sites still show their booking buttons. |
| R11 | Email the concierge a neat summary with the patient's name, address, email, telephone and WhatsApp | Met |
| R12 | Make the concierge address configurable | Met |
| R13 | Run on iPhone and Android | **Partly met:** runs in the phone's browser. App Store and Google Play versions have not been built or tested. |
| R14 | Clean, modern and very easy to use | Met by design. Tested by the owner on one Android phone, not yet with patients. |

## 3. The journey

Seven numbered steps, then a confirmation. Every numbered step after the first shows its progress and a Back button.

| Step | Screen (`src/screens/`) | What the person does |
| --- | --- | --- |
| 1 | `Home` | Picks a specialty from tiles or a list, or searches in everyday words such as "knee" |
| 2 | `Destination` | Picks a country. Each card shows its hospital count. A country with none is disabled. |
| 3 | `Hospitals`, `HospitalDetail` | Searches, filters and ranks the list, opens a hospital, contacts it, chooses it |
| 4 | `Flights` | Optionally enters route, dates and travellers, looks at flights, notes one they like |
| 5 | `Stay` | Optionally picks lodging type and budget, looks at places, notes one they like |
| 6 | `Details` | Enters patient, carer and contact details |
| 7 | `Review` | Checks everything, agrees to the use of the details, sends |
| – | `Sent` | Sees confirmation and a reference number |

`SettingsScreen` opens from the gear icon on the first screen and is meant for testers.

### Rules for each step

**Specialty and destination**
- Specialties show the everyday name first ("Heart") and the medical name second ("Cardiology").
- Changing the specialty or the country clears the chosen hospital and doctor.

**Hospital list**
- Filters: text search over name, city and address; one city; JCI accreditation.
- The list is ordered by one rating source at a time, chosen by the user. Scores from different sources are never averaged or compared. Hospitals that only other sources have rated come next, then unrated ones.
- Every score appears with its scale and source. With no score or ranking, the app says "Not rated yet".

**Hospital page**
- A contact row appears only if the hospital publishes that detail. The app names any missing telephone, WhatsApp or email.
- WhatsApp and email open with an enquiry already written. It names the specialty and asks about cost, timing and medical reports.
- Named doctors appear only when they match the chosen specialty. The patient can mark one as preferred.

**Flights and stay**
- Both can be skipped. A flight search needs an airport, a departure date, and either a return date or "I don't know my return date yet".
- Travellers: 1 to 9, starting at 2.
- Before any outside site opens, a panel says to look and not book, and how to come back.
- On return, a "Welcome back" panel offers a note field and a button to the next step. It must still be there if the phone reloaded the page.
- Airbnb is hidden for China, because it has no listings in mainland China. Booking.com searches by city, because it finds nothing by hospital name.

**Details**

| Field | Rule |
| --- | --- |
| Patient's full name | Required, at least 2 characters |
| Country, town or city, address | Required. Country starts as the departure airport's country. |
| Email | Required, valid format |
| Telephone | Required. Converted to international format, 8 to 15 digits |
| WhatsApp | Same as telephone, or a separate valid number |
| Best way to reach them | WhatsApp (default), phone call or email |
| Carer's name | Required only when a carer fills in the form |
| Carer's relationship, patient's age, about the condition | Optional |

The 26 home countries, their airports and dialling codes are in `src/places.ts`.

**Review and send**
- The screen says "Not sent yet" until the request is accepted.
- Nothing is sent without the consent tick. Consent is asked for again each time the app is reopened.
- "Sent" appears only when the email service confirms it accepted the request. On failure, the screen says so and the answers are kept.
- The reference is `SF-` plus six characters, leaving out I, O, 0 and 1 because they are easily confused.
- "Start another search" clears the trip choices and keeps the patient's personal details.

### Coming back later

- Answers and the current step are saved on the phone.
- Reopened within 3 hours, the app returns to the same step. After that, the first screen offers "Continue your request" if a hospital was chosen.
- The phone's own Back button moves back one step.

## 4. The concierge email

`buildSections` in `src/email.ts` produces the content for both the Review screen and the email, so the two always match. Empty rows and sections are left out.

| Section | Rows |
| --- | --- |
| Patient | Full name, age, email address, telephone, WhatsApp, home address, best way to reach them |
| Carer | Request made by, relationship |
| Treatment | Specialty, destination, about the condition |
| Hospital | Hospital, preferred doctor, address, telephone, WhatsApp, email, ratings |
| Travel | Flying from, leaving, returning, travellers, flight chosen |
| Accommodation | Type of stay, budget per night, place chosen |

- **Subject:** `Patient request SF-XXXXXX: <name>, <specialty> in <country>`
- **Reply-to:** the patient's email address

### Delivery

| Situation | What happens |
| --- | --- |
| A Web3Forms key is set (today) | The app posts the request to Web3Forms, which emails the inbox that owns the key. It gives up after 30 seconds. |
| No key, but an address is set | The patient's own email app opens with the request filled in, and they press send there |
| Neither is set | The app says nothing was sent |

**The interface to a replacement service:** `POST` JSON to `sendEndpoint`, holding `access_key`, `subject`, `from_name`, `replyto`, `Reference`, and one property per row above, named by its label. Success is an HTTP 2xx status **and** `{"success": true}`. A browser app also needs the service to allow cross-origin requests.

[Web3Forms' free plan](https://web3forms.com/pricing) accepts 250 requests a month and then stops until the next month. It [keeps submissions](https://docs.web3forms.com/getting-started/faq) for three years by default, or as little as seven days if set on the form.

## 5. Hospital data

`data/hospitals.json` is bundled into the app, so patients see changes only after a rebuild and release. The copy at the repository root, `/data/hospitals.json`, must stay identical.

Coverage on 24 December 2026:

| | India | Turkey | China | South Africa | Total |
| --- | --- | --- | --- | --- | --- |
| Hospitals | 21 | 14 | 17 | 14 | **66** |
| Telephone | 21 | 12 | 14 | 14 | **61** |
| Email | 13 | 3 | 8 | 14 | **38** |
| WhatsApp | 11 | 7 | 2 | 0 | **20** |
| Address | 20 | 12 | 17 | 14 | **63** |

China has no hospital listed for weight-loss surgery or dermatology. Nobody has yet called or messaged the numbers to confirm them.

### Record format

| Field | Type | Notes |
| --- | --- | --- |
| `id` | text | Lowercase words joined by hyphens, unique, never changed once published |
| `name`, `city` | text | Required |
| `country` | `IN`, `TR`, `CN` or `ZA` | Required |
| `airport` | text | Three-letter code of the nearest main airport, used for flight search |
| `specialties` | list | Ids from the file's `specialties` list |
| `address`, `website`, `internationalPage`, `doctorsUrl`, `email` | text or null | |
| `phone`, `whatsapp` | text or null | International format, such as `+919876543210` |
| `contactNote`, `summary` | text or null | Shown to patients |
| `accreditations` | list | Such as `JCI`, `NABH` |
| `ratings` | list | `source`, `score`, `scale`, `reviewCount`, `asOf`, `url` |
| `rankings` | list | `source`, `result`, `year`, `url`, for grades that aren't scores |
| `doctors` | list | `name`, `specialty`, `title`, `url` |
| `sources` | object | The web page each contact detail and claim came from |
| `lat`, `lng` | number or null | Not used by the app yet |
| `checkedOn` | date | Shown to patients as "Details checked" |

### Data rules

1. Never guess a contact, rating or doctor. Use `null` or an empty list.
2. Fill `whatsapp` only when the hospital publishes the number as WhatsApp.
3. Every contact detail needs an entry in `sources`, and every rating needs its source name and scale.
4. Update `checkedOn` only when the record has actually been checked.

## 6. How it is built

One Expo (React Native) codebase in TypeScript serves the web and is set up for iPhone and Android. There is no server and no database: the app is static files, and only the concierge request leaves the phone for our own purposes.

| Part | Where |
| --- | --- |
| App shell and screen list | `App.tsx` |
| Trip state, navigation, saving | `src/store.tsx` |
| Hospital lookup, ranking, rating text | `src/data.ts` |
| Request content and sending | `src/email.ts` |
| Links to WhatsApp, maps, flights, lodging | `src/links.ts` |
| The "look, don't book" panels | `src/LookAround.tsx` |
| Shared components, colours, fonts | `src/ui.tsx`, `src/theme.ts`, `src/motifs.tsx` |
| Delivery settings | `concierge.config.json` (explained in [README](README.md)) |
| Web build | `scripts/build-web.mjs` |

Navigation is a small stack in `store.tsx`, not a routing library. On the web it is kept in the browser's history, so the Back gesture works.

**Saved on the phone** (AsyncStorage, which is unencrypted browser storage on the web): `trip.v1` for the answers, `nav.v1` for the current step, and `conciergeEmail.v1` and `web3formsKey.v1` for a tester's own delivery settings.

### Release

`npm run build:web` replaces the `/docs` folder. GitHub Pages serves `/docs` from `main`, so merging a pull request publishes it. The older test link on `raw.githack.com` runs from the branch `claude/project-thread-xq5jx8`; it does not follow `main`.

## 7. Design

- Indigo and marigold, drawn from adire cloth. Bricolage Grotesque for titles, Instrument Sans for text.
- Designed for phones. On wider screens the app stays in a 520-pixel column.
- One main action per screen, fixed at the bottom.
- Plain English and short sentences. Errors say how to fix the problem.

## 8. Quality

| Area | Today | Proposed target |
| --- | --- | --- |
| Download size | About 190 KB of code when compressed, plus fonts | Keep under 300 KB, because many patients pay for mobile data |
| Weak connections | System fonts are used if ours fail. A failed send keeps the answers. | Same |
| Accessibility | Labels, large touch targets and visible focus are in place. Selected states are not announced on the web (K3). | WCAG 2.2 level AA |
| Languages | English only | Add French, for Cameroon |
| Automated tests | Type check only | The checks in section 9, run on every pull request |

## 9. Acceptance checks

A release is acceptable when all of these pass on an iPhone-size and an Android-size screen:

1. A patient can go from specialty to "Sent" while skipping flights and stay.
2. Opening a lodging or flight site and returning shows "Welcome back", including after a page reload.
3. Submitting empty details lists what needs fixing and does not move on.
4. The Nigerian number `0803 123 4567` is sent as `+2348031234567`.
5. Nothing is sent until consent is ticked.
6. When the email service fails, the app says the request was not sent and never shows "Sent".
7. The request that is sent contains every row shown on the Review screen, plus the reference.
8. A hospital with no WhatsApp number shows no WhatsApp row and says one couldn't be found.
9. The phone's Back button returns to the previous step.

All nine passed on 28 December 2026 against the 1.1.0 web build, at iPhone and Android screen sizes in simulated Chrome, with stand-ins for Web3Forms and the outside sites. Check 2 was run with a lodging site, not a flight search. Real iPhones and Safari were not tested.

## 10. Before real patients use it

These block launch.

| ID | What | Why |
| --- | --- | --- |
| L1 | Send requests through a service the business controls | Requests hold names, contacts and medical details. Today they pass through a free third party that keeps copies. |
| L2 | Take legal advice on health data, then publish a privacy notice | Health details are sensitive data under [Nigerian](https://www.dlapiperdataprotection.com/?c=NG&t=law) and [Kenyan](https://www.odpc.go.ke/wp-content/uploads/2026/04/Guidance-Note-on-Cross-border-Data-Transfers.pdf) rules, and Kenya has specific rules on sending them abroad. Cameroon has had [a data protection law](https://www.dlapiperdataprotection.com/?c=CM&t=law) since December 2024. The app has no privacy notice. |
| L3 | Move to business hosting on an owned domain | [GitHub doesn't allow](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) Pages to host an online business |
| L4 | Call or message the hospitals' main numbers | Patients will rely on them |
| L5 | Hide the tester settings (`allowInAppSettings: false`), after fixing K1 | A patient could redirect their own request |
| L6 | Confirm that a request sent from the live address arrives | Not confirmed in the project so far. Delivery was confirmed from the older test link. |

### Known problems in version 1.1.0

| ID | Problem |
| --- | --- |
| K1 | "Clear my details" exists only in Settings, so hiding Settings also removes the only way to erase saved details from a phone. This matters on shared phones. |
| K2 | Changing `sendEndpoint` alone is not enough to leave Web3Forms. Sending still requires a non-empty `web3formsKey`, and the consent text still names Web3Forms. |
| K3 | On the web, screen readers are not told whether a checkbox is ticked or a chip is selected. The installed `react-native-web` ignores `accessibilityState`. |
| K4 | No fallback address is set, so if Web3Forms fails the patient can only try again. |
| K5 | Clearing the key in Settings has no effect: the built-in key is used again. A tester therefore can't try the "own email app" route. |
| K6 | After editing the hospital, flights or stay from Review, the patient walks forward through the later steps again instead of returning to Review. |
| K7 | The Web3Forms key is public by design and the app adds no captcha, so anyone could send junk to the inbox or use up the monthly allowance. |

## 11. Suggested order of work

A proposal, not an agreed plan.

1. **Safe to launch:** L1 to L6 and K1 to K4.
2. **Better information:** more named doctors, ratings and WhatsApp numbers, and a routine for re-checking contacts.
3. **Wider reach:** French, then App Store and Google Play versions, which need Apple and Google developer accounts.
4. **Concierge tools:** medical report uploads and request tracking. Both need a server.

### Decisions still open

- The final name, and the domain that goes with it
- Which email or server service to use for L1
- Who re-checks hospital details, and how often
- How the service earns money, and whether hospitals pay to be listed. If they do, the app must say so.
