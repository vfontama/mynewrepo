import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { BackHandler, Platform } from 'react-native';
import config from '../concierge.config.json';
import type { CountryCode } from './data';

export type Trip = {
  specialty: string | null;
  country: CountryCode | null;
  hospitalId: string | null;
  doctor: string | null;
  fromAirport: string | null;
  departDate: string | null;
  returnDate: string | null;
  travellers: number;
  flightNote: string;
  stayType: string | null;
  stayBudget: string | null;
  stayNote: string;
  forSomeoneElse: boolean;
  carerName: string;
  carerRelation: string;
  name: string;
  age: string;
  email: string;
  homeCountry: string;
  city: string;
  address: string;
  phone: string;
  whatsappSame: boolean;
  whatsapp: string;
  contactBy: string;
  medicalNote: string;
  consent: boolean;
  /** Reference of the request once it has been sent; empty until then. */
  sentRef: string;
};

export const emptyTrip: Trip = {
  specialty: null, country: null, hospitalId: null, doctor: null,
  fromAirport: null, departDate: null, returnDate: null, travellers: 2, flightNote: '',
  stayType: null, stayBudget: null, stayNote: '',
  forSomeoneElse: false, carerName: '', carerRelation: '',
  name: '', age: '', email: '', homeCountry: '', city: '', address: '',
  phone: '', whatsappSame: true, whatsapp: '', contactBy: 'WhatsApp', medicalNote: '', consent: false, sentRef: '',
};

export type Screen =
  | 'home' | 'destination' | 'hospitals' | 'hospital' | 'flights' | 'stay' | 'details' | 'review' | 'sent' | 'settings';

export type Away = { step: 'flights' | 'stay'; site: string };

type Store = {
  trip: Trip;
  set: (patch: Partial<Trip>) => void;
  clear: () => void;
  /** Drops this trip's choices but keeps who the patient is. */
  newTrip: () => void;
  screen: Screen;
  go: (s: Screen) => void;
  back: () => void;
  restart: () => void;
  conciergeEmail: string;
  web3formsKey: string;
  saveDelivery: (email: string, key: string) => void;
  /** The search site the person has gone to look at, until they say they are back. */
  away: Away | null;
  setAway: (a: Away | null) => void;
  /** Returns to the step the person was last on. */
  resume: () => void;
};

const Ctx = createContext<Store | null>(null);
export const useApp = () => useContext(Ctx)!;

const TRIP_KEY = 'trip.v1';
const EMAIL_KEY = 'conciergeEmail.v1';
const FORM_KEY = 'web3formsKey.v1';
const NAV_KEY = 'nav.v1';
// Phones often close a page that is left in the background. Within this time, reopening
// the app goes straight back to the same step. After it, Home offers to continue.
const RETURN_WINDOW_MS = 3 * 60 * 60 * 1000;
const isWeb = Platform.OS === 'web';

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [trip, setTrip] = useState<Trip>(emptyTrip);
  const [stack, setStack] = useState<Screen[]>(['home']);
  const [emailOverride, setEmailOverride] = useState('');
  const [keyOverride, setKeyOverride] = useState('');
  const [away, setAwayState] = useState<Away | null>(null);
  const lastStack = useRef<Screen[]>([]);
  const awayRef = useRef<Away | null>(null);
  const stackRef = useRef(stack);
  stackRef.current = stack;

  useEffect(() => {
    AsyncStorage.multiGet([TRIP_KEY, EMAIL_KEY, FORM_KEY, NAV_KEY])
      .then(([[, savedTrip], [, savedEmail], [, savedKey], [, savedNav]]) => {
        // Consent is asked for on every request, so it is never restored.
        if (savedTrip) setTrip({ ...emptyTrip, ...JSON.parse(savedTrip), consent: false });
        if (savedEmail && config.allowInAppSettings) setEmailOverride(savedEmail);
        if (savedKey && config.allowInAppSettings) setKeyOverride(savedKey);
        if (!savedNav) return;
        const nav = JSON.parse(savedNav) as { stack: Screen[]; away: Away | null; at: number };
        lastStack.current = nav.stack;
        if (Date.now() - nav.at > RETURN_WINDOW_MS) return;
        if (isWeb) {
          // A reloaded page keeps its history, but a new tab needs the earlier steps put back.
          if (window.history.state?.stack?.length !== nav.stack.length) {
            window.history.replaceState({ stack: nav.stack.slice(0, 1) }, '');
            for (let i = 2; i <= nav.stack.length; i++) window.history.pushState({ stack: nav.stack.slice(0, i) }, '');
          }
        }
        setStack(nav.stack);
        awayRef.current = nav.away;
        setAwayState(nav.away);
      })
      .catch(() => undefined)
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => {
      AsyncStorage.setItem(TRIP_KEY, JSON.stringify(trip)).catch(() => undefined);
    }, 300);
    return () => clearTimeout(timer);
  }, [trip, ready]);

  // Saved at once, not after a delay, because the page may be closed as soon as another site opens.
  const saveNav = useCallback(() => {
    if (lastStack.current.length < 2) return void AsyncStorage.removeItem(NAV_KEY).catch(() => undefined);
    AsyncStorage.setItem(
      NAV_KEY,
      JSON.stringify({ stack: lastStack.current, away: awayRef.current, at: Date.now() }),
    ).catch(() => undefined);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const now = stack[stack.length - 1];
    if (now === 'sent') lastStack.current = [];
    else if (now !== 'home' && now !== 'settings') lastStack.current = stack;
    saveNav();
  }, [stack, ready, saveNav]);
  const setAway = useCallback((a: Away | null) => {
    awayRef.current = a;
    setAwayState(a);
    saveNav();
  }, [saveNav]);

  // The stack lives in browser history on the web, so the phone's back gesture works there too.
  useEffect(() => {
    if (isWeb) {
      if (!window.history.state?.stack) window.history.replaceState({ stack: ['home'] }, '');
      const onPop = (e: PopStateEvent) => setStack(e.state?.stack ?? ['home']);
      window.addEventListener('popstate', onPop);
      return () => window.removeEventListener('popstate', onPop);
    }
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stackRef.current.length < 2) return false;
      setStack((s) => s.slice(0, -1));
      return true;
    });
    return () => sub.remove();
  }, []);

  const move = useCallback((next: Screen[]) => {
    if (isWeb) window.history.pushState({ stack: next }, '');
    setStack(next);
  }, []);
  const go = useCallback((s: Screen) => move([...stackRef.current, s]), [move]);
  const back = useCallback(() => {
    if (stackRef.current.length < 2) return;
    if (isWeb) window.history.back();
    else setStack((s) => s.slice(0, -1));
  }, []);
  const restart = useCallback(() => move(['home']), [move]);
  const resume = useCallback(() => {
    move(lastStack.current.length > 1 ? lastStack.current : ['home', 'destination', 'hospitals', 'hospital']);
  }, [move]);

  const set = useCallback((patch: Partial<Trip>) => setTrip((t) => ({ ...t, ...patch })), []);
  const clear = useCallback(() => setTrip(emptyTrip), []);
  const newTrip = useCallback(
    () =>
      setTrip((t) => ({
        ...t,
        specialty: null, country: null, hospitalId: null, doctor: null,
        departDate: null, returnDate: null, flightNote: '', stayNote: '', medicalNote: '', consent: false, sentRef: '',
      })),
    [],
  );
  const saveDelivery = useCallback((email: string, key: string) => {
    setEmailOverride(email);
    setKeyOverride(key);
    AsyncStorage.multiSet([[EMAIL_KEY, email], [FORM_KEY, key]]).catch(() => undefined);
  }, []);

  if (!ready) return null;
  return (
    <Ctx.Provider
      value={{
        trip, set, clear, newTrip, screen: stack[stack.length - 1], go, back, restart,
        conciergeEmail: emailOverride || config.conciergeEmail,
        web3formsKey: keyOverride || config.web3formsKey, saveDelivery, away, setAway, resume,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
