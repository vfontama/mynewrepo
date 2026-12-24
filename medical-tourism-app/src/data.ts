import raw from '../data/hospitals.json';

export type CountryCode = 'IN' | 'TR' | 'CN' | 'ZA';
export type Rating = {
  source: string;
  score: number;
  scale: number;
  reviewCount: number | null;
  asOf?: string | null;
  url?: string | null;
};
export type Ranking = { source: string; result: string; year?: string | number | null; url?: string | null };
export type Doctor = { name: string; specialty: string; title?: string | null; url?: string | null };
export type Hospital = {
  id: string;
  name: string;
  country: CountryCode;
  city: string;
  address: string | null;
  lat?: number | null;
  lng?: number | null;
  website: string | null;
  internationalPage: string | null;
  doctorsUrl?: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  contactNote?: string | null;
  specialties: string[];
  accreditations: string[];
  airport: string | null;
  summary: string | null;
  ratings: Rating[];
  rankings?: Ranking[];
  doctors: Doctor[];
  checkedOn?: string | null;
};

export const hospitals = (raw as unknown as { hospitals: Hospital[] }).hospitals;
export const hospitalById = (id: string | null) => hospitals.find((h) => h.id === id) ?? null;

export const destinations: { code: CountryCode; name: string }[] = [
  { code: 'IN', name: 'India' },
  { code: 'TR', name: 'Turkey' },
  { code: 'CN', name: 'China' },
  { code: 'ZA', name: 'South Africa' },
];
export const destinationName = (code: CountryCode | null) =>
  destinations.find((d) => d.code === code)?.name ?? '';

/** Hospitals offering a specialty in a country. A null argument matches everything. */
export const findHospitals = (specialty: string | null, country: CountryCode | null) =>
  hospitals.filter(
    (h) => (!specialty || h.specialties.includes(specialty)) && (!country || h.country === country),
  );

const shortNames: Record<string, string> = {
  "Newsweek World's Best Hospitals 2026": 'Newsweek 2026',
  'Vaidam patient reviews': 'Vaidam patients',
  'Life Healthcare in-patient survey': 'Life patient survey',
  'Fudan China Hospital Ranking': 'Fudan ranking',
  'Brand Finance brand strength index 2026': 'Brand Finance',
};
export const shortSource = (source: string) => shortNames[source] ?? source;

export const ratingFrom = (h: Hospital, source: string | null) => h.ratings.find((r) => r.source === source);

/** Rating sources used by these hospitals, starting with the one that covers the most of them. */
export const sourcesFor = (list: Hospital[]) => {
  const counts = new Map<string, number>();
  for (const h of list) for (const r of [...h.ratings, ...(h.rankings ?? [])]) counts.set(r.source, (counts.get(r.source) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]).map(([source]) => source);
};

/** A hospital's standing with one source, for ordering only. Letter grades count their pluses (A++++ beats A+). */
const standing = (h: Hospital, source: string | null) => {
  const rating = ratingFrom(h, source);
  if (rating) return rating.score / rating.scale;
  const ranking = h.rankings?.find((r) => r.source === source);
  return ranking ? (ranking.result.match(/\+/g)?.length ?? 0) : -1;
};

/**
 * Orders by a single source, since scores from different sources can't be compared.
 * Hospitals only other sources have rated come next, then unrated ones, each by name.
 */
export const sortBySource = (list: Hospital[], source: string | null) => {
  const known = (h: Hospital) => (h.ratings.length || h.rankings?.length ? 1 : 0);
  return [...list].sort(
    (a, b) => standing(b, source) - standing(a, source) || known(b) - known(a) || a.name.localeCompare(b.name),
  );
};

export const ratingText = (r: Rating) =>
  `${r.score}/${r.scale}, ${r.source}` + (r.reviewCount ? ` (${r.reviewCount.toLocaleString('en-GB')} reviews)` : '');

export const rankingText = (r: Ranking) =>
  `${r.result}, ${r.source}` + (r.year && !r.source.includes(String(r.year)) ? ` ${r.year}` : '');
