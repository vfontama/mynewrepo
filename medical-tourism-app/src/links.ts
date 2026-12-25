import * as WebBrowser from 'expo-web-browser';
import { Linking, Platform } from 'react-native';
import { destinationName, type Hospital } from './data';
import type { Trip } from './store';

export async function open(url: string) {
  // On the web, tel: and mailto: must not open an empty tab.
  if (Platform.OS === 'web' && /^(tel|mailto):/.test(url)) {
    window.location.href = url;
    return;
  }
  await Linking.openURL(url).catch(() => undefined);
}

/** Opens a site to look at. The iPhone and Android apps show it over the app, with a button to close it. */
export async function browse(url: string) {
  if (Platform.OS === 'web') return void window.open(url, '_blank', 'noopener');
  await WebBrowser.openBrowserAsync(url).catch(() => open(url));
}

const q = encodeURIComponent;

export const callUrl = (phone: string) => `tel:${phone}`;
export const whatsappUrl = (number: string, text: string) =>
  `https://wa.me/${number.replace(/\D/g, '')}?text=${q(text)}`;
export const mailUrl = (to: string, subject: string, body: string) =>
  `mailto:${to}?subject=${q(subject)}&body=${q(body)}`;
export const mapUrl = (h: Hospital) =>
  `https://www.google.com/maps/search/?api=1&query=${q(`${h.name}, ${h.address ?? h.city}`)}`;

export const flightsUrl = (t: Trip, h: Hospital) =>
  `https://www.google.com/travel/flights/search?q=${q(
    `${t.returnDate ? 'Round trip' : 'One-way'} flights from ${t.fromAirport} to ${h.airport ?? h.city} on ${t.departDate}` +
      (t.returnDate ? ` returning ${t.returnDate}` : ''),
  )}&hl=en`;

const near = (h: Hospital) => `${h.name}, ${h.city}, ${destinationName(h.country)}`;

export const googleHotelsUrl = (h: Hospital) =>
  `https://www.google.com/travel/search?q=${q(`hotels near ${near(h)}`)}&hl=en`;

// Booking.com finds nothing when searched by hospital name, so this one goes by city.
export const bookingUrl = (t: Trip, h: Hospital) => {
  const p = [`ss=${q(`${h.city}, ${destinationName(h.country)}`)}`, `group_adults=${t.travellers}`, 'no_rooms=1'];
  if (t.departDate && t.returnDate) p.push(`checkin=${t.departDate}`, `checkout=${t.returnDate}`);
  return `https://www.booking.com/searchresults.html?${p.join('&')}`;
};

export const airbnbUrl = (t: Trip, h: Hospital) => {
  const p = [`adults=${t.travellers}`];
  if (t.departDate && t.returnDate) p.push(`checkin=${t.departDate}`, `checkout=${t.returnDate}`);
  return `https://www.airbnb.com/s/${q(near(h))}/homes?${p.join('&')}`;
};
