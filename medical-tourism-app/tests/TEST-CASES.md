# Safiri Health: test cases

143 cases: 63 happy paths, 58 unhappy paths and 22 edge cases. The plan behind them is in [TEST-SPEC.md](TEST-SPEC.md) and the last results are in [results.html](results.html).

This file is made from the tests by `npm run docs`. Change a case in its `.spec.js` file, not here.

## Choosing a specialty

| ID | Type | Case | Steps | Expected result |
| --- | --- | --- | --- | --- |
| SP-01 | Happy | First screen offers specialties and an emergency warning | Open the app for the first time. | The question “What do you need treatment for?”, all 20 specialties and the emergency advice are shown. No “Continue your request”. |
| SP-02 | Happy | Every specialty can be chosen | Tap each of the 20 specialties in turn. | Each one opens step 2 for that specialty. |
| SP-03 | Happy | Everyday words find the right specialty | Search for knee, cancer, pregnancy, teeth, sugar, fibroids, kidney, eye and stroke. | Each search lists the matching specialty, such as Bones and joints for “knee”. |
| SP-04 | Happy | British and American spellings both work | Search for paediatrics, pediatrics, orthopaedics, orthopedics, gynaecology, gynecology, tumour and tumor. | Both spellings find the same specialty. |
| SP-05 | Edge | Search ignores capitals and extra spaces | Search for “  KNEE  ”. | Bones and joints is listed. |
| SP-06 | Unhappy | A search with no match gives advice | Search for “xyzxyz”, then clear the search. | A message suggests what to try. Clearing brings all specialties back. |
| SP-07 | Unhappy | Symbols and code in the search box are harmless | Search for “.*(&lt;b>[”. | The app says nothing matches. It does not crash. |
| SP-08 | Unhappy | Natural phrases find a specialty | Search for “knee pain”, “heart surgery”, “breast cancer” and “eye doctor”. | Each phrase lists the related specialty. |

## Choosing a country

| ID | Type | Case | Steps | Expected result |
| --- | --- | --- | --- | --- |
| DE-01 | Happy | Hospital counts are right for every specialty and country | For each of the 20 specialties, open step 2 and read the four country cards. | Each card shows the number of matching hospitals in the data file. |
| DE-02 | Unhappy | A country with no hospitals cannot be chosen | Choose Skin, then try to tap China. Repeat for Weight loss. | China says “None listed yet” and tapping it does nothing. |
| DE-03 | Edge | Changing the country clears the old hospital | Choose a hospital in India, go back to step 2 and choose Turkey. | The Indian hospital is no longer chosen, and the list shows Turkish hospitals. |
| DE-04 | Edge | Changing the specialty clears the old hospital | Choose a heart hospital, return to the first screen and choose Cancer. | The heart hospital is no longer chosen. |

## Hospital list

| ID | Type | Case | Steps | Expected result |
| --- | --- | --- | --- | --- |
| HL-01 | Happy | The right hospitals are listed for every specialty and country | Open the list for all 80 combinations of specialty and country (78 have hospitals). | Each list holds exactly the matching hospitals in the data file. |
| HL-02 | Happy | Search by hospital name, city and address | In the India heart list, search for “apollo”, “kochi” and “sector 38”. | Only hospitals whose name, city or address match are listed. |
| HL-03 | Happy | Filter by city, then remove the filter | In the India heart list, tap Chennai, then tap it again. | Only Chennai hospitals are shown, then the whole list returns. |
| HL-04 | Happy | Filter by JCI accreditation | In the India heart list, tap “JCI accredited”. | Only JCI-accredited hospitals are listed. |
| HL-05 | Edge | No JCI filter where no hospital has it | Open the South Africa heart list. | The “JCI accredited” filter is not offered. |
| HL-06 | Unhappy | Filters that match nothing can be cleared | Tap Chennai and search for “mumbai”. Then tap “Clear filters”. | “No hospital matches those filters” appears, then the whole list returns. |
| HL-07 | Happy | List is ranked best first, one source at a time | In the India heart list, tap each “Rank by” source. | Scores from that source run from high to low, followed by hospitals it has not rated. |
| HL-08 | Edge | Hospitals with no rating come last and say so | Open the South Africa heart list. | Unrated hospitals show “Not rated yet” and come after every rated one. |
| HL-09 | Unhappy | Turkish names can be found from a plain keyboard | In the Turkey heart list, search for “Acibadem”, “Koc” and “Sisli”. | Acıbadem, Koç and Memorial Şişli hospitals are found without typing Turkish letters. |
| HL-10 | Unhappy | Hospital name and city can be searched together | In the India heart list, search for “apollo hyderabad”. | The Apollo hospital in Hyderabad is listed. |
| HL-11 | Edge | A list of one reads correctly | Open the South Africa list for Recovery and rehab. | It says “1 hospital”, not “1 hospitals”. |

## Hospital page

| ID | Type | Case | Steps | Expected result |
| --- | --- | --- | --- | --- |
| HP-01 | Happy | All 66 hospital pages show the right contact details | Open every hospital page. | WhatsApp, Call, Email and Directions show the values in the data file. Details a hospital does not publish are left out and named as missing. |
| HP-02 | Happy | Call opens the phone with the hospital’s number | On the Medanta page, tap Call. | The phone app is asked to dial +919560398936. |
| HP-03 | Happy | WhatsApp opens with an enquiry already written | On the Medanta page, tap WhatsApp. | WhatsApp opens for the hospital’s number. The message names the hospital and specialty and asks about cost, timing and reports. |
| HP-04 | Happy | Email opens with an enquiry already written | On the Medanta page, tap Email. | An email to the hospital opens with a subject and the same enquiry. |
| HP-05 | Happy | Directions and website links open | On the Medanta page, tap Directions, then the website row. | Google Maps opens for the hospital, then the hospital’s own site. |
| HP-06 | Unhappy | A hospital with few published details is still usable | Open Dünyagöz, which publishes no phone, email or address. | No Call or Email row. The app says they could not be found. Directions uses the city. |
| HP-07 | Happy | Every rating shows its score, scale and source | Open Medanta, which has three ratings. | All three show score, scale, source and number of reviews. |
| HP-08 | Happy | Only doctors for the chosen specialty are listed | Open Fortis Memorial for Cancer, then for Heart. | Two cancer doctors are listed for Cancer and none for Heart. |
| HP-09 | Happy | A preferred doctor can be chosen and removed | Prefer a doctor at Fortis Memorial and look at Review. Then remove the choice. | The doctor appears in the request, then disappears. |
| HP-10 | Edge | Choosing another hospital drops the preferred doctor | Prefer a doctor at Fortis Memorial, go back and choose Medanta. | The Fortis doctor is not sent with a Medanta request. |
| HP-11 | Unhappy | Looking at another hospital does not change the one chosen | Choose Medanta and continue to flights. Go back to the list, open Artemis to read it, then go back without choosing it. | Medanta is still the chosen hospital. |
| HP-12 | Happy | The page says when details were checked | Open the Medanta page. | It shows “Details checked” with the date, and asks people to confirm costs with the hospital. |
| HP-13 | Happy | Link to a hospital’s own doctor search | Open Life Kingsbury and tap “Find a doctor on their website”. | The hospital group’s doctor search opens. |
| HP-14 | Happy | The hospital can be swapped from Review | On Review, tap Edit beside Hospital, then “See other hospitals”. Open Artemis and choose it. | Review opens again and shows Artemis, with every other answer kept. |

## Flights

| ID | Type | Case | Steps | Expected result |
| --- | --- | --- | --- | --- |
| FL-01 | Happy | Search a return flight | Choose Lagos, a leaving date and a return date. Tap “See flights and prices”, then open Google Flights. | Google Flights opens for a round trip from LOS to DEL on those dates. |
| FL-02 | Happy | Search with no return date | Choose Nairobi and a leaving date, and tick “I don’t know my return date yet”. Open Google Flights. | A one-way search opens. The request later says “Open return”. |
| FL-03 | Unhappy | Searching flights with nothing filled in | Tap “See flights and prices” straight away. | Three messages say what to choose. No outside site opens. |
| FL-04 | Unhappy | Searching flights without a return date or the box ticked | Choose an airport and leaving date only, then search. | Only the return date message appears, and nothing opens. |
| FL-05 | Unhappy | Past dates cannot be chosen | Set the phone’s date to 15 June 2027 and open the leaving calendar. | 14 June is disabled, 15 June can be tapped, and the calendar cannot go back to May. |
| FL-06 | Unhappy | Return must be after leaving | Choose the 10th to leave and open the return calendar. | The 9th and 10th are disabled. The 11th can be tapped. |
| FL-07 | Edge | Moving the leaving date past the return clears the return | Choose 10th to 24th, then change leaving to the 26th. | The return date is emptied, so an impossible trip cannot be sent. |
| FL-08 | Edge | Travellers stay between 1 and 9 | Tap minus until it stops, then plus until it stops. | It starts at 2, stops at 1 and stops at 9. |
| FL-09 | Happy | Find an airport by city or country | In the airport list, search for “Douala”, “kenya” and “Atlantis”. | Douala is found, Kenya lists three airports, and Atlantis says nothing matches. |
| FL-10 | Happy | Patients are told to look, not book | Fill in the flight form and tap “See flights and prices”. Close the panel instead of opening the site. | The panel says not to book or pay yet and how to come back. Closing it opens nothing. |
| FL-11 | Happy | Welcome back after looking at flights | Open Google Flights and return. Note “Ethiopian ET900” and continue. | “Welcome back” is waiting. The note is saved and step 5 opens. |
| FL-12 | Unhappy | Welcome back survives the phone closing the page | Open Google Flights. Reload the app, as a phone does when short of memory. | “Welcome back” still appears on step 4, with the dates kept. |
| FL-13 | Edge | Dates across New Year and in a leap year | On 31 December 2027, choose 1 January 2028 to leave. Then open February 2028 for the return. | 1 January 2028 can be chosen, and February 2028 has a 29th but no 30th. |
| FL-14 | Unhappy | Old travel dates are not used after they have passed | Save a trip leaving on 10 June 2027. Come back on 20 June, continue, and search flights. | The app asks for a new leaving date instead of searching for a day that has gone. |

## Stay

| ID | Type | Case | Steps | Expected result |
| --- | --- | --- | --- | --- |
| ST-01 | Happy | Lodging type and budget reach the request | Choose Serviced apartment and $40 to $80, then go to Review. | Both are shown under Accommodation. |
| ST-02 | Edge | A lodging choice can be changed or removed | Tap Hotel, then Guest house, then Guest house again. | Only one is ever chosen, and the last tap removes it. |
| ST-03 | Happy | Google Hotels searches near the hospital | Tap “Hotels near the hospital on Google” and open it. | The search names the hospital, city and country. |
| ST-04 | Happy | Airbnb opens with dates and guests filled in | With dates and 2 travellers set, open Airbnb. | The address holds the hospital area, both dates and 2 adults. |
| ST-05 | Happy | Booking.com opens for the city with dates and guests | With dates and 3 travellers set, open Booking.com. | The search is for Gurugram, India, with both dates and 3 adults. |
| ST-06 | Edge | Airbnb is not offered for China | Open step 5 for a hospital in Beijing. | Google and Booking.com are offered. Airbnb is not. |
| ST-07 | Unhappy | Lodging search without dates | Skip flights, then open Booking.com. | The search opens without dates, and the app says to set them on the site. |
| ST-08 | Unhappy | Welcome back after lodging survives a reload | Open Booking.com, reload the app, note “Hotel Sample” and continue. | “Welcome back” is shown, the note is saved and step 6 opens. |

## Patient details

| ID | Type | Case | Steps | Expected result |
| --- | --- | --- | --- | --- |
| DT-01 | Happy | Complete details move on to Review | Fill in every required answer and tap Next. | Step 7 opens and shows the answers. |
| DT-02 | Unhappy | Empty form is refused | Tap Next with nothing filled in. | Six answers are marked for fixing, each with a message, and step 6 stays open. |
| DT-03 | Unhappy | Errors clear as they are fixed | Leave only the name empty, tap Next, then type the name. | “1 answer above needs fixing” appears, then goes away. |
| DT-04 | Unhappy | Answers made only of spaces are refused | Type spaces for the name, town and address, then tap Next. | All three are marked for fixing. |
| DT-05 | Unhappy | Badly formed email addresses are refused | Try “ada”, “ada@example”, “@example.com”, “ada test@example.com”, “ada@@example.com” and “ada@example,com”. | Each one is marked for fixing. |
| DT-06 | Unhappy | Common email typing slips are caught | Try “ada@example..com” and “ada@example.com,”. | Both are marked for fixing, because no reply could reach them. |
| DT-07 | Happy | Less common but valid emails are accepted | Try “ada+care@mail.example.co.ke” and “a.b-c_d@example.africa”. | Both are accepted. |
| DT-08 | Happy | Local phone numbers become international | Enter local numbers for Nigeria, Kenya, Cameroon, Ghana, Côte d’Ivoire and Benin. | Review shows each with its country code. 0803 123 4567 becomes +2348031234567. Côte d’Ivoire and Benin keep their first zero. |
| DT-09 | Happy | Numbers already in international form are kept | Enter “+234 803 123 4567”, “00234 803 123 4567” and “2348031234567”. | All three are sent as +2348031234567. |
| DT-10 | Unhappy | Impossible phone numbers are refused | Try letters, “123”, “+” and a 20-digit number. | Each one is marked for fixing. |
| DT-11 | Unhappy | A number written “+234 (0)803…” is corrected | Enter “+234 (0)803 123 4567”, a common way to write Nigerian numbers. | It is sent as +2348031234567, or refused. It must not be sent with the extra zero, which cannot be dialled. |
| DT-12 | Happy | A separate WhatsApp number can be given | Untick “This number is also on WhatsApp” and enter 0809 999 8888. | Review shows both numbers. |
| DT-13 | Unhappy | A missing or wrong WhatsApp number is refused | Untick the box and tap Next. Then enter “12” and tap Next. | “Enter your WhatsApp number” appears both times. |
| DT-14 | Happy | A carer can fill in the form | Tick the carer box, enter “Chidi Test” and “Son”, and tap Next. | Review shows the carer as well as the patient. |
| DT-15 | Unhappy | A carer must give their name | Tick the carer box and tap Next without a name. | “Enter your own name” appears. |
| DT-16 | Edge | Unticking the carer box removes the carer | Fill in a carer, untick the box and tap Next. | Review shows no carer. |
| DT-17 | Edge | Age accepts only digits | Type “5x4 years” as the age. | The field holds 54. |
| DT-18 | Unhappy | An impossible age is questioned | Enter 999 as the age and tap Next. | The age is marked for fixing. |
| DT-19 | Happy | Home country is filled in from the airport | Fly from Douala, then open step 6. | Cameroon is already chosen, with a hint about +237. |
| DT-20 | Edge | Accents, emoji, code and long notes are kept as typed | Use the name “Zoë N’Diaye-Ọlá” and a 3,000-character note with line breaks, an emoji and “&lt;script>”. | Review and the sent request hold the text unchanged, and no code runs. |
| DT-21 | Happy | Best way to reach the patient is passed on | Choose Phone call, then go to Review. | Review shows “Phone call”. |

## Review and send

| ID | Type | Case | Steps | Expected result |
| --- | --- | --- | --- | --- |
| RV-01 | Happy | Whole journey with every step filled in | Start at the first screen. Choose Heart, India and Medanta. Look at flights and lodging, note one of each, fill in the details, agree and send. | The confirmation appears and one request is sent, holding every choice. |
| RV-02 | Happy | Shortest journey, skipping flights and lodging | Choose Teeth, Turkey and the first hospital. Skip flights and lodging, fill in the details, agree and send. | The confirmation appears and the request is sent without travel choices. |
| RV-03 | Happy | The concierge gets exactly what Review shows | Fill in every possible answer, compare Review with the request sent. | All rows match, with the reference, a clear subject and the patient’s email as reply address. |
| RV-04 | Unhappy | Nothing is sent without consent | Tap “Send to concierge” without ticking the agreement. Then tick it, untick it and tap again. | The app asks for the tick each time, and nothing is sent. |
| RV-05 | Unhappy | Email service breaks down | Send while the email service answers with a server error (500). | The app says the request was not sent, never shows the confirmation, and keeps the answers. |
| RV-06 | Unhappy | Email service refuses the request | Send while the service answers normally but says it did not accept the request. | The app says the request was not sent, never shows the confirmation, and keeps the answers. |
| RV-07 | Unhappy | Monthly email allowance used up | Send while the service answers “too many requests” (429). | The app says the request was not sent, never shows the confirmation, and keeps the answers. |
| RV-08 | Unhappy | Email service sends back nonsense | Send while a hotel Wi-Fi sign-in page answers instead of the service. | The app says the request was not sent, never shows the confirmation, and keeps the answers. |
| RV-09 | Unhappy | Phone has no internet | Send with no internet connection. | The app says the request was not sent, never shows the confirmation, and keeps the answers. |
| RV-10 | Unhappy | Email service never answers | Send on a connection that hangs, and wait 30 seconds. | The button says “Sending…”, then the app gives up and says the request was not sent. |
| RV-11 | Unhappy | Trying again after a failure works | Send while the service is down. Bring it back and press Send again. | The second try succeeds with the same reference and the same answers. |
| RV-12 | Unhappy | Tapping Send twice sends one request | Double-tap “Send to concierge” on a slow connection. | One request is sent. |
| RV-13 | Happy | Each Edit button opens the right step | On Review, tap Edit for each of the six sections. | Patient, Carer and Treatment open step 6. Hospital opens the hospital page. Travel opens step 4. Accommodation opens step 5. |
| RV-14 | Unhappy | After editing the hospital, one tap returns to Review | On Review, tap Edit beside Hospital, then “Choose this hospital”. | Review opens again. |
| RV-15 | Unhappy | Required details cannot be removed on the way back to Review | On Review, tap Edit beside Patient. Delete the name, email and phone number. Press Back instead of Next, agree and send. | The app refuses to send and says what is missing. |
| RV-16 | Unhappy | A space after the email address does not spoil the reply address | Enter “ada.test@example.com ” with a space at the end, as phone keyboards often add, and send. | The reply address is sent without the space. |
| RV-17 | Unhappy | Backup by email app when the service fails | With a concierge address saved in Settings, send while the service is down, then tap “Send from my email app”. | The phone’s email app opens, addressed to the concierge, holding the whole request. |
| RV-18 | Unhappy | A backup exists when the email service is down | Without changing any settings, send while the service is down. | The patient is offered another way to reach the concierge. |
| RV-19 | Unhappy | A request changed after sending is not shown as already sent | Send a request. Press the phone’s Back button to the hospital list, choose a different hospital and continue to Review. | Review says the changed request has not been sent yet. |
| RV-20 | Unhappy | Travel dates that have passed are not sent | Fill in a request leaving on 10 June 2027. Reopen it on 20 June and go to Review, then send. | Review explains that the old dates were removed, and the request is sent without them. |
| RV-21 | Unhappy | A request with no answers cannot be sent | Reach Review with nothing filled in, agree and tap Send. | The app asks for a hospital and sends nothing. |

## Confirmation

| ID | Type | Case | Steps | Expected result |
| --- | --- | --- | --- | --- |
| CF-01 | Happy | Confirmation says how the concierge will reply | Send three requests, choosing WhatsApp, Phone call and Email. | The message says “on WhatsApp”, “by phone” or “by email”, and asks people to wait before booking. |
| CF-02 | Happy | A new search keeps the patient’s details | After sending, tap “Start another search”. Choose a new hospital and go to step 6. | The first screen opens with no old request. The patient’s details are still filled in. |
| CF-03 | Unhappy | A new search clears the old trip choices | Send a request with a hotel, a budget and 3 travellers. Tap “Start another search”. | Dates, notes, lodging type, budget and travellers are all cleared, so they cannot slip into the next request. |
| CF-04 | Edge | Reopening after sending starts at the first screen | Send a request, close the app and open it again. | The first screen opens and does not offer to continue the sent request. |

## Coming back later

| ID | Type | Case | Steps | Expected result |
| --- | --- | --- | --- | --- |
| CB-01 | Happy | Reloading keeps the step and the answers | Fill in part of step 6 and reload. | Step 6 opens with the same answers. |
| CB-02 | Happy | Reopened within 3 hours, the app returns to the same step | Leave on step 5. Open the app in a new tab 2 hours 59 minutes later, then press Back. | Step 5 opens, and Back goes to step 4. |
| CB-03 | Edge | Reopened after 3 hours, the app offers to continue | Leave on step 5 and open the app 3 hours 1 minute later. Tap “Continue your request”. | The first screen opens with the offer. Tapping it opens step 5. |
| CB-04 | Happy | The phone’s Back button goes back one step at a time | From Review, press the phone’s Back button seven times. | Steps 6, 5, 4, the hospital page, the list, step 2 and the first screen open in turn. |
| CB-05 | Unhappy | Damaged saved data does not break the app | Open the app when the saved answers are unreadable. | The first screen opens and can be used. |
| CB-06 | Unhappy | The app works when the phone blocks saving | Open the app with browser storage switched off and complete a request. | The request can still be sent. |
| CB-07 | Unhappy | A saved hospital that has left the list is handled | Reopen on the flights step when the saved hospital is no longer in the data. | “Choose a hospital first” appears and Back works. |
| CB-08 | Edge | Consent is asked for again after reopening | Tick the agreement on Review, reload and tap Send. | The app asks for the tick again and sends nothing. |

## Settings

| ID | Type | Case | Steps | Expected result |
| --- | --- | --- | --- | --- |
| SE-01 | Happy | Settings shows the version | Tap the gear icon. | The version number in app.json is shown. |
| SE-02 | Unhappy | A wrong key or email is refused | Enter “12345” as the key and “concierge” as the email, then Save. | Both are marked with a message, and “Saved” does not appear. |
| SE-03 | Happy | A different key is used for sending | Save another valid key, reload the app, then send a request. | The request carries the new key. |
| SE-04 | Unhappy | Clearing the key switches to the patient’s own email app | Empty the key, enter a concierge address and Save. Then send a request. | The patient’s own email app opens instead of the email service. |
| SE-05 | Happy | “Clear my details” erases the saved answers | With a request part-way, tap “Clear my details” in Settings. | The name, contacts and choices are gone from the phone. |
| SE-06 | Unhappy | After clearing, reopening does not return to an empty request | Leave the app on Review. More than 3 hours later, open it, tap “Clear my details” in Settings, close it and open it again. | The first screen opens. It is not possible to send an empty request. |
| SE-07 | Happy | Details can be cleared from the first screen | With a saved request, tap “Clear my details from this phone” on the first screen. Choose “Keep them”, then do it again and confirm. | The app asks first. Keeping changes nothing, and confirming erases everything. |
| SE-08 | Happy | Another email service works without a code change | Set sendEndpoint to another service and empty the key, as in concierge.config.json. Send a request. | The request goes to that service. The app no longer mentions Web3Forms. |

## Screen sizes

| ID | Type | Case | Steps | Expected result |
| --- | --- | --- | --- | --- |
| SC-01 | Happy | No sideways scrolling on any screen size | Open all eight main screens at widths of 320, 360, 390, 430 and 768 pixels. | Nothing runs off the side of the screen. |
| SC-02 | Unhappy | A failed send is still usable on a small phone | On a 320 by 568 screen, send while the service is down. | The message, the tick box and the Send button all fit on the screen. |
| SC-03 | Edge | On a computer the app stays in a phone-width column | Open the app on a 1,280-pixel-wide screen. | The content is no wider than 520 pixels. |

## Accessibility

| ID | Type | Case | Steps | Expected result |
| --- | --- | --- | --- | --- |
| AC-01 | Unhappy | Screen readers are told whether a box is ticked | Tick the agreement on Review and read what a screen reader is given. | The box is announced as unticked, then ticked. |
| AC-02 | Unhappy | Screen readers are told which option is chosen | Choose Hotel on step 5 and read what a screen reader is given. | Hotel is announced as selected or pressed. |
| AC-03 | Happy | Automatic accessibility check | Run the axe checker (WCAG 2.2 A and AA rules) on all eight main screens. | No serious or critical problems. |
| AC-04 | Happy | The app can be used from a keyboard | Without touching the screen, use Tab and Enter to choose a specialty and a country. Open the airport list and close it with Escape. | Every action works from the keyboard. |
| AC-05 | Edge | Buttons are big enough to tap | Measure every button on the eight main screens, and the X that clears a search. | Each is at least 44 pixels high and wide. |

## Weak connections

| ID | Type | Case | Steps | Expected result |
| --- | --- | --- | --- | --- |
| NW-01 | Unhappy | The app still opens when its fonts cannot load | Open the app with the font files blocked. | The first screen appears in the phone’s own font. |
| NW-02 | Unhappy | Losing the connection part-way does not lose the request | Load the app, go offline, complete steps 1 to 7 and send. Reconnect and send again. | Every step works offline. Sending fails with a clear message, then succeeds. |

## Privacy

| ID | Type | Case | Steps | Expected result |
| --- | --- | --- | --- | --- |
| PR-01 | Happy | Nothing leaves the phone before Send | Complete steps 1 to 7 without opening an outside site, and watch all traffic. | The app contacts no outside service until Send is pressed. |

## Hospital data

| ID | Type | Case | Steps | Expected result |
| --- | --- | --- | --- | --- |
| DA-01 | Happy | Every hospital record is complete | Check the id, name, country, city, airport code, specialties and checked date of all 66 records. | All are present and valid, and no id or name repeats. |
| DA-02 | Happy | Contact details are well formed | Check every phone, WhatsApp number and email. | Numbers are international. A number from another country is explained in a note patients can read. Emails are valid. |
| DA-03 | Unhappy | No contact detail without a source | Look for a phone, WhatsApp, email or address with no source page. | None is found. |
| DA-04 | Happy | Ratings are possible values with a source | Check every rating and ranking. | Scores fall between 0 and their scale, and each names its source. |
| DA-05 | Happy | Web links are secure and well formed | Check every website, international page, doctor search and doctor profile link. | All are valid https addresses. |
| DA-06 | Edge | Both copies of the hospital file match | Compare the app’s copy with the one at the top of the repository. | They are identical. |

## Published app

| ID | Type | Case | Steps | Expected result |
| --- | --- | --- | --- | --- |
| RE-01 | Happy | The code passes its type check | Run npm run typecheck. | No errors. |
| RE-02 | Happy | The live site is the build that was tested | Download the live page and code and compare them with /docs. | They are identical. |
| RE-03 | Edge | The download is small enough for mobile data | Measure the compressed code. | Under 300 KB. |
| RE-04 | Unhappy | No private concierge address in the public code | Read the settings file and search the published code for personal email addresses. | The address is empty and none is found. |
| RE-05 | Happy | The app can be added to a phone’s home screen | Check the web app manifest and its icon. | It has a name, a start page and an icon that exists. |
