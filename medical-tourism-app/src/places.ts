export type Home = { code: string; name: string; dial: string; airports: { iata: string; city: string }[] };

/** Countries patients travel from, with their main international airports. */
export const homes: Home[] = [
  { code: 'NG', name: 'Nigeria', dial: '+234', airports: [
    { iata: 'LOS', city: 'Lagos' }, { iata: 'ABV', city: 'Abuja' }, { iata: 'PHC', city: 'Port Harcourt' }, { iata: 'KAN', city: 'Kano' }, { iata: 'ENU', city: 'Enugu' } ] },
  { code: 'CM', name: 'Cameroon', dial: '+237', airports: [
    { iata: 'DLA', city: 'Douala' }, { iata: 'NSI', city: 'Yaoundé' }, { iata: 'GOU', city: 'Garoua' } ] },
  { code: 'KE', name: 'Kenya', dial: '+254', airports: [
    { iata: 'NBO', city: 'Nairobi' }, { iata: 'MBA', city: 'Mombasa' }, { iata: 'KIS', city: 'Kisumu' } ] },
  { code: 'GH', name: 'Ghana', dial: '+233', airports: [{ iata: 'ACC', city: 'Accra' }, { iata: 'KMS', city: 'Kumasi' }] },
  { code: 'UG', name: 'Uganda', dial: '+256', airports: [{ iata: 'EBB', city: 'Entebbe' }] },
  { code: 'TZ', name: 'Tanzania', dial: '+255', airports: [{ iata: 'DAR', city: 'Dar es Salaam' }, { iata: 'JRO', city: 'Kilimanjaro' }, { iata: 'ZNZ', city: 'Zanzibar' }] },
  { code: 'RW', name: 'Rwanda', dial: '+250', airports: [{ iata: 'KGL', city: 'Kigali' }] },
  { code: 'ET', name: 'Ethiopia', dial: '+251', airports: [{ iata: 'ADD', city: 'Addis Ababa' }] },
  { code: 'CI', name: "Côte d'Ivoire", dial: '+225', airports: [{ iata: 'ABJ', city: 'Abidjan' }] },
  { code: 'SN', name: 'Senegal', dial: '+221', airports: [{ iata: 'DSS', city: 'Dakar' }] },
  { code: 'GA', name: 'Gabon', dial: '+241', airports: [{ iata: 'LBV', city: 'Libreville' }] },
  { code: 'CD', name: 'DR Congo', dial: '+243', airports: [{ iata: 'FIH', city: 'Kinshasa' }, { iata: 'FBM', city: 'Lubumbashi' }] },
  { code: 'ZM', name: 'Zambia', dial: '+260', airports: [{ iata: 'LUN', city: 'Lusaka' }] },
  { code: 'ZW', name: 'Zimbabwe', dial: '+263', airports: [{ iata: 'HRE', city: 'Harare' }] },
  { code: 'MZ', name: 'Mozambique', dial: '+258', airports: [{ iata: 'MPM', city: 'Maputo' }] },
  { code: 'AO', name: 'Angola', dial: '+244', airports: [{ iata: 'NBJ', city: 'Luanda' }] },
  { code: 'MW', name: 'Malawi', dial: '+265', airports: [{ iata: 'LLW', city: 'Lilongwe' }, { iata: 'BLZ', city: 'Blantyre' }] },
  { code: 'BJ', name: 'Benin', dial: '+229', airports: [{ iata: 'COO', city: 'Cotonou' }] },
  { code: 'TG', name: 'Togo', dial: '+228', airports: [{ iata: 'LFW', city: 'Lomé' }] },
  { code: 'ML', name: 'Mali', dial: '+223', airports: [{ iata: 'BKO', city: 'Bamako' }] },
  { code: 'BF', name: 'Burkina Faso', dial: '+226', airports: [{ iata: 'OUA', city: 'Ouagadougou' }] },
  { code: 'SL', name: 'Sierra Leone', dial: '+232', airports: [{ iata: 'FNA', city: 'Freetown' }] },
  { code: 'LR', name: 'Liberia', dial: '+231', airports: [{ iata: 'ROB', city: 'Monrovia' }] },
  { code: 'GM', name: 'Gambia', dial: '+220', airports: [{ iata: 'BJL', city: 'Banjul' }] },
  { code: 'TD', name: 'Chad', dial: '+235', airports: [{ iata: 'NDJ', city: "N'Djamena" }] },
  { code: 'SS', name: 'South Sudan', dial: '+211', airports: [{ iata: 'JUB', city: 'Juba' }] },
];

export const homeByCode = (code: string) => homes.find((h) => h.code === code);
export const airportLabel = (iata: string | null) => {
  for (const h of homes) for (const a of h.airports) if (a.iata === iata) return `${a.city} (${iata})`;
  return iata ?? '';
};

// Côte d'Ivoire, Gabon and Benin numbers keep their leading zero abroad.
const keepsZero = ['CI', 'GA', 'BJ'];

/** Turns a locally typed number into international format, e.g. 0803 123 4567 to +2348031234567. */
export function toInternational(input: string, countryCode: string): string {
  const cleaned = input.replace(/[^\d+]/g, '');
  if (cleaned.startsWith('+') || cleaned.startsWith('00')) {
    // "+44 (0)20" and "+234 0803" carry a zero that is only dialled inside the country.
    const intl = input.replace(/\(0\)/, '').replace(/[^\d+]/g, '').replace(/^00/, '+');
    const home = homes.find((h) => intl.startsWith(h.dial));
    if (!home) return intl;
    const rest = cleaned.replace(/^00/, '+').slice(home.dial.length);
    return home.dial + (keepsZero.includes(home.code) ? rest : rest.replace(/^0/, ''));
  }
  const dial = homeByCode(countryCode)?.dial ?? '';
  if (dial && cleaned.startsWith(dial.slice(1)) && cleaned.length > 10) return toInternational(`+${cleaned}`, countryCode);
  return dial + (keepsZero.includes(countryCode) ? cleaned : cleaned.replace(/^0/, ''));
}
export const isPhone = (intl: string) => /^\+\d{8,15}$/.test(intl);
