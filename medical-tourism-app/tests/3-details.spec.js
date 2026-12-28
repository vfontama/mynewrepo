// Step 6: patient details.
const { tc, expect, heart, full, patient } = require('./helpers');

const wrong = /answers? above needs? fixing/;
const phoneError = 'Enter a phone number we can call.';

tc('DT-01', 'happy', 'Complete details move on to Review', {
  steps: 'Fill in every required answer and tap Next.', expected: 'Step 7 opens and shows the answers.',
}, async ({ app }) => {
  await app.at('details', heart);
  await app.fillDetails();
  await app.toReview();
  await app.onStep(7);
  await expect(app.row('Full name')).toHaveText(patient.name);
  await expect(app.row('Home address')).toHaveText('12 Sample Street, Ikeja, Lagos, Nigeria');
});
tc('DT-02', 'unhappy', 'Empty form is refused', {
  steps: 'Tap Next with nothing filled in.', expected: 'Six answers are marked for fixing, each with a message, and step 6 stays open.',
}, async ({ app }) => {
  await app.at('details', heart);
  await app.toReview();
  await app.sees('6 answers above need fixing', 'Enter the patient’s full name.', 'Choose the country you live in.', 'Enter your town or city.', 'Enter your street address or area.', /Enter a full email address/, phoneError);
  await app.onStep(6);
});
tc('DT-03', 'unhappy', 'Errors clear as they are fixed', {
  steps: 'Leave only the name empty, tap Next, then type the name.', expected: '“1 answer above needs fixing” appears, then goes away.',
}, async ({ app }) => {
  await app.at('details', { ...full, name: '' });
  await app.toReview();
  await app.sees('1 answer above needs fixing');
  await app.field('Patient’s full name').fill('Ada Test');
  await app.lacks(wrong);
  await app.toReview();
  await app.onStep(7);
});
tc('DT-04', 'unhappy', 'Answers made only of spaces are refused', {
  steps: 'Type spaces for the name, town and address, then tap Next.', expected: 'All three are marked for fixing.',
}, async ({ app }) => {
  await app.at('details', { ...full, name: '   ', city: '  ', address: '   ' });
  await app.toReview();
  await app.sees('3 answers above need fixing');
});
tc('DT-05', 'unhappy', 'Badly formed email addresses are refused', {
  steps: 'Try “ada”, “ada@example”, “@example.com”, “ada test@example.com”, “ada@@example.com” and “ada@example,com”.', expected: 'Each one is marked for fixing.',
}, async ({ app }) => {
  await app.at('details', full);
  for (const bad of ['ada', 'ada@example', '@example.com', 'ada test@example.com', 'ada@@example.com', 'ada@example,com']) {
    await app.field('Email address').fill(bad);
    await app.toReview();
    await expect(app.text(/Enter a full email address/), bad).toBeVisible();
  }
});
tc('DT-06', 'unhappy', 'Common email typing slips are caught', {
  steps: 'Try “ada@example..com” and “ada@example.com,”.', expected: 'Both are marked for fixing, because no reply could reach them.',
}, async ({ app }) => {
  await app.at('details', full);
  const accepted = [];
  for (const bad of ['ada@example..com', 'ada@example.com,']) {
    await app.field('Email address').fill(bad);
    await app.toReview();
    await app.page.waitForTimeout(150);
    if (await app.text('7 of 7', { exact: true }).count()) { accepted.push(bad); await app.tap('Back'); await app.onStep(6); }
  }
  expect(accepted, 'bad addresses the form accepted').toEqual([]);
});
tc('DT-07', 'happy', 'Less common but valid emails are accepted', {
  steps: 'Try “ada+care@mail.example.co.ke” and “a.b-c_d@example.africa”.', expected: 'Both are accepted.',
}, async ({ app }) => {
  await app.at('details', full);
  for (const ok of ['ada+care@mail.example.co.ke', 'a.b-c_d@example.africa']) {
    await app.field('Email address').fill(ok);
    await app.toReview();
    await expect(app.row('Email address')).toHaveText(ok);
    await app.tap('Back');
    await app.onStep(6);
  }
});
tc('DT-08', 'happy', 'Local phone numbers become international', {
  steps: 'Enter local numbers for Nigeria, Kenya, Cameroon, Ghana, Côte d’Ivoire and Benin.',
  expected: 'Review shows each with its country code. 0803 123 4567 becomes +2348031234567. Côte d’Ivoire and Benin keep their first zero.',
}, async ({ app, page }) => {
  await app.at('details', full);
  for (const [homeCountry, phone, want] of [
    ['NG', '0803 123 4567', '+2348031234567'], ['KE', '0712-345-678', '+254712345678'], ['CM', '6 71 23 45 67', '+237671234567'],
    ['GH', '(024) 412 3456', '+233244123456'], ['CI', '07 01 02 03 04', '+2250701020304'], ['BJ', '01 97 12 34 56', '+2290197123456'],
  ]) {
    await page.evaluate((t) => localStorage.setItem('trip.v1', JSON.stringify({ ...JSON.parse(localStorage.getItem('trip.v1')), ...t })), { homeCountry, phone });
    await page.reload();
    await app.onStep(6);
    await app.toReview();
    await expect(app.row('Telephone'), homeCountry).toHaveText(want);
    await app.tap('Back');
    await app.onStep(6);
  }
});
tc('DT-09', 'happy', 'Numbers already in international form are kept', {
  steps: 'Enter “+234 803 123 4567”, “00234 803 123 4567” and “2348031234567”.', expected: 'All three are sent as +2348031234567.',
}, async ({ app }) => {
  await app.at('details', full);
  for (const typed of ['+234 803 123 4567', '00234 803 123 4567', '2348031234567']) {
    await app.field('Telephone number').fill(typed);
    await app.toReview();
    await expect(app.row('Telephone'), typed).toHaveText('+2348031234567');
    await app.tap('Back');
    await app.onStep(6);
  }
});
tc('DT-10', 'unhappy', 'Impossible phone numbers are refused', {
  steps: 'Try letters, “123”, “+” and a 20-digit number.', expected: 'Each one is marked for fixing.',
}, async ({ app }) => {
  await app.at('details', full);
  for (const bad of ['call me', '123', '+', '08031234567803123456']) {
    await app.field('Telephone number').fill(bad);
    await app.toReview();
    await expect(app.text(phoneError), bad).toBeVisible();
  }
});
tc('DT-11', 'unhappy', 'A number written “+234 (0)803…” is corrected', {
  steps: 'Enter “+234 (0)803 123 4567”, a common way to write Nigerian numbers.',
  expected: 'It is sent as +2348031234567, or refused. It must not be sent with the extra zero, which cannot be dialled.',
}, async ({ app }) => {
  await app.at('details', full);
  await app.field('Telephone number').fill('+234 (0)803 123 4567');
  await app.toReview();
  await app.page.waitForTimeout(200);
  if (await app.text('7 of 7', { exact: true }).count()) await expect(app.row('Telephone')).toHaveText('+2348031234567', { timeout: 1000 });
  else await app.sees(phoneError);
});
tc('DT-12', 'happy', 'A separate WhatsApp number can be given', {
  steps: 'Untick “This number is also on WhatsApp” and enter 0809 999 8888.', expected: 'Review shows both numbers.',
}, async ({ app }) => {
  await app.at('details', full);
  await app.page.getByRole('checkbox', { name: 'This number is also on WhatsApp' }).click();
  await app.field('WhatsApp number').fill('0809 999 8888');
  await app.toReview();
  await expect(app.row('Telephone')).toHaveText('+2348031234567');
  await expect(app.page.getByText('+2348099998888')).toBeVisible();
});
tc('DT-13', 'unhappy', 'A missing or wrong WhatsApp number is refused', {
  steps: 'Untick the box and tap Next. Then enter “12” and tap Next.', expected: '“Enter your WhatsApp number” appears both times.',
}, async ({ app }) => {
  await app.at('details', full);
  await app.page.getByRole('checkbox', { name: 'This number is also on WhatsApp' }).click();
  await app.toReview();
  await app.sees('Enter your WhatsApp number.');
  await app.field('WhatsApp number').fill('12');
  await app.toReview();
  await app.sees('Enter your WhatsApp number.');
});
tc('DT-14', 'happy', 'A carer can fill in the form', {
  steps: 'Tick the carer box, enter “Chidi Test” and “Son”, and tap Next.', expected: 'Review shows the carer as well as the patient.',
}, async ({ app }) => {
  await app.at('details', full);
  await app.page.getByRole('checkbox', { name: /^I’m a carer/ }).click();
  await app.field('Your name').fill('Chidi Test');
  await app.field('Your relationship to the patient').fill('Son');
  await app.toReview();
  await expect(app.row('Request made by')).toHaveText('Chidi Test');
  await expect(app.row('Relationship')).toHaveText('Son');
  await expect(app.row('Full name')).toHaveText(patient.name);
});
tc('DT-15', 'unhappy', 'A carer must give their name', {
  steps: 'Tick the carer box and tap Next without a name.', expected: '“Enter your own name” appears.',
}, async ({ app }) => {
  await app.at('details', full);
  await app.page.getByRole('checkbox', { name: /^I’m a carer/ }).click();
  await app.toReview();
  await app.sees('Enter your own name.');
});
tc('DT-16', 'edge', 'Unticking the carer box removes the carer', {
  steps: 'Fill in a carer, untick the box and tap Next.', expected: 'Review shows no carer.',
}, async ({ app }) => {
  await app.at('details', { ...full, forSomeoneElse: true, carerName: 'Chidi Test' });
  await app.page.getByRole('checkbox', { name: /^I’m a carer/ }).click();
  await app.toReview();
  await app.onStep(7);
  await app.lacks('Chidi Test');
});
tc('DT-17', 'edge', 'Age accepts only digits', {
  steps: 'Type “5x4 years” as the age.', expected: 'The field holds 54.',
}, async ({ app }) => {
  await app.at('details', heart);
  await app.field('Patient’s age').fill('5x4 years');
  await expect(app.field('Patient’s age')).toHaveValue('54');
});
tc('DT-18', 'unhappy', 'An impossible age is questioned', {
  steps: 'Enter 999 as the age and tap Next.', expected: 'The age is marked for fixing.',
}, async ({ app }) => {
  await app.at('details', { ...full, age: '999' });
  await app.toReview();
  await app.page.waitForTimeout(300);
  await expect(app.text('6 of 7', { exact: true }), 'still on step 6').toBeVisible({ timeout: 1000 });
});
tc('DT-19', 'happy', 'Home country is filled in from the airport', {
  steps: 'Fly from Douala, then open step 6.', expected: 'Cameroon is already chosen, with a hint about +237.',
}, async ({ app }) => {
  await app.at('flights', heart);
  await app.pick('Flying from', 'Douala (DLA)');
  await app.tap('Skip flights for now');
  await app.tap('Continue to your details');
  await expect(app.button('Country you live in: Cameroon')).toBeVisible();
  await app.sees('We’ll add +237 for you.');
});
tc('DT-20', 'edge', 'Accents, emoji, code and long notes are kept as typed', {
  steps: 'Use the name “Zoë N’Diaye-Ọlá” and a 3,000-character note with line breaks, an emoji and “<script>”.',
  expected: 'Review and the sent request hold the text unchanged, and no code runs.',
}, async ({ app }) => {
  const medicalNote = `Line one\nLine two 🙏\n<script>window.hacked = 1</script><img src=x onerror="window.hacked=1">\n${'Long note. '.repeat(270)}end`;
  await app.at('details', { ...full, name: 'Zoë N’Diaye-Ọlá' });
  await app.field('About the condition').fill(medicalNote);
  await app.toReview();
  await app.sees('Zoë N’Diaye-Ọlá');
  await app.send();
  await app.isSent();
  expect(app.requests[0]['About the condition']).toBe(medicalNote);
  expect(app.requests[0]['Full name']).toBe('Zoë N’Diaye-Ọlá');
  expect(await app.page.evaluate(() => window.hacked)).toBeUndefined();
});
tc('DT-21', 'happy', 'Best way to reach the patient is passed on', {
  steps: 'Choose Phone call, then go to Review.', expected: 'Review shows “Phone call”.',
}, async ({ app }) => {
  await app.at('details', full);
  await app.tap('Phone call');
  await app.toReview();
  await expect(app.row('Best way to reach them')).toHaveText('Phone call');
});
