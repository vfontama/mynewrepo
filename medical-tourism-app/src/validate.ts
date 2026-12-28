import { homeByCode, isPhone, toInternational } from './places';
import type { Trip } from './store';

export type Errors = Partial<Record<keyof Trip, string>>;

/** Refuses the slips people make on a phone: a stray comma, two dots, or a space in the middle. */
export const isEmail = (v: string) =>
  /^[^\s@,;<>()]+@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(v) && !/\.\.|^\.|\.@/.test(v);

/** What still needs fixing in the patient's details. Used on the form, and again before anything is sent. */
export function checkDetails(t: Trip): Errors {
  const e: Errors = {};
  if (t.name.trim().length < 2) e.name = 'Enter the patient’s full name.';
  if (Number(t.age) > 120) e.age = 'Check the age. Leave it blank if you’re not sure.';
  if (!isEmail(t.email.trim())) e.email = 'Enter a full email address, such as name@example.com.';
  if (!homeByCode(t.homeCountry)) e.homeCountry = 'Choose the country you live in.';
  if (!t.city.trim()) e.city = 'Enter your town or city.';
  if (!t.address.trim()) e.address = 'Enter your street address or area.';
  if (!isPhone(toInternational(t.phone, t.homeCountry))) e.phone = 'Enter a phone number we can call.';
  if (!t.whatsappSame && !isPhone(toInternational(t.whatsapp, t.homeCountry))) e.whatsapp = 'Enter your WhatsApp number.';
  if (t.forSomeoneElse && t.carerName.trim().length < 2) e.carerName = 'Enter your own name.';
  return e;
}
