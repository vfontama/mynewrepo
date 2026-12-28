import config from '../concierge.config.json';
import { destinationName, hospitalById, rankingText, ratingText } from './data';
import { showDate } from './dates';
import { airportLabel, homeByCode, toInternational } from './places';
import { specialtyById } from './specialties';
import type { Trip } from './store';

export type Section = { title: string; rows: [label: string, value: string][] };

export const newReference = () => {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return `SF-${Array.from({ length: 6 }, () => letters[Math.floor(Math.random() * letters.length)]).join('')}`;
};

/** The request as titled sections. The review screen and the email both use this, so they always match. */
export function buildSections(t: Trip): Section[] {
  const h = hospitalById(t.hospitalId);
  const s = specialtyById(t.specialty);
  const phone = toInternational(t.phone, t.homeCountry);
  const all: Section[] = [
    {
      title: 'Patient',
      rows: [
        ['Full name', t.name],
        ['Age', t.age],
        ['Email address', t.email],
        ['Telephone', phone],
        ['WhatsApp', t.whatsappSame ? phone : t.whatsapp && toInternational(t.whatsapp, t.homeCountry)],
        ['Home address', [t.address.trim(), t.city.trim(), homeByCode(t.homeCountry)?.name].filter(Boolean).join(', ')],
        ['Best way to reach them', t.contactBy],
      ],
    },
    {
      title: 'Carer',
      rows: t.forSomeoneElse ? [['Request made by', t.carerName], ['Relationship', t.carerRelation]] : [],
    },
    {
      title: 'Treatment',
      rows: [
        ['Specialty', s ? s.label : ''],
        ['Destination', destinationName(t.country)],
        ['About the condition', t.medicalNote],
      ],
    },
    {
      title: 'Hospital',
      rows: h
        ? [
            ['Hospital', h.name],
            ['Preferred doctor', t.doctor ?? ''],
            ['Hospital address', h.address ?? h.city],
            ['Hospital telephone', h.phone ?? ''],
            ['Hospital WhatsApp', h.whatsapp ?? ''],
            ['Hospital email', h.email ?? ''],
            ['Ratings', [...h.ratings.map(ratingText), ...(h.rankings ?? []).map(rankingText)].join('; ')],
          ]
        : [],
    },
    {
      title: 'Travel',
      rows: [
        ['Flying from', airportLabel(t.fromAirport)],
        ['Leaving', showDate(t.departDate)],
        ['Returning', t.returnDate ? showDate(t.returnDate) : t.departDate ? 'Open return' : ''],
        ['Travellers', String(t.travellers)],
        ['Flight chosen', t.flightNote],
      ],
    },
    {
      title: 'Accommodation',
      rows: [
        ['Type of stay', t.stayType ?? ''],
        ['Budget per night', t.stayBudget ?? ''],
        ['Place chosen', t.stayNote],
      ],
    },
  ];
  return all
    .map((sec) => ({ ...sec, rows: sec.rows.map(([k, v]): [string, string] => [k, v.trim()]).filter(([, v]) => v) }))
    .filter((sec) => sec.rows.length > 0);
}

export const subjectFor = (t: Trip, ref: string) =>
  `Patient request ${ref}: ${t.name.trim()}, ${specialtyById(t.specialty)?.label ?? 'care'} in ${destinationName(t.country)}`;

/** Plain-text version, used when the request is sent from the person's own mail app. */
export const plainText = (t: Trip, ref: string) =>
  [
    `Reference: ${ref}`,
    ...buildSections(t).map(
      (sec) => `${sec.title.toUpperCase()}\n${sec.rows.map(([k, v]) => `${k}: ${v}`).join('\n')}`,
    ),
  ].join('\n\n');

/** Web3Forms needs a key and keeps a copy. A service of our own at `sendEndpoint` needs neither. */
export const usesWeb3Forms = config.sendEndpoint.includes('web3forms.com');
export const canSend = (key: string) => !!config.sendEndpoint && (!!key || !usesWeb3Forms);

/** Posts the request to the service that emails it. True only when the service confirms it accepted it. */
export async function sendRequest(t: Trip, ref: string, key: string): Promise<boolean> {
  const fields: Record<string, string> = { Reference: ref };
  for (const sec of buildSections(t)) for (const [k, v] of sec.rows) fields[k] = v;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  try {
    const res = await fetch(config.sendEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        ...(key ? { access_key: key } : {}),
        subject: subjectFor(t, ref),
        from_name: config.appName,
        replyto: t.email.trim(),
        ...fields,
      }),
      signal: controller.signal,
    });
    const body = await res.json().catch(() => ({}));
    return res.ok && body.success === true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}
