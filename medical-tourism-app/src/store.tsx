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
};

export const emptyTrip: Trip = {
  specialty: null, country: null, hospitalId: null, doctor: null,
  fromAirport: null, departDate: null, returnDate: null, travellers: 2, flightNote: '',
  stayType: null, stayBudget: null, stayNote: '',
  forSomeoneElse: false, carerName: '', carerRelation: '',
  name: '', age: '', email: '', homeCountry: '', city: '', address: '',
  phone: '', whatsappSame: true, whatsapp: '', contactBy: 'WhatsApp', medicalNote: '', consent: false,
};

export type Screen =
  | 'home' | 'destination' | 'hospitals' | 'hospital' | 'flights' | 'stay' | 'details' | 'review' | 'sent' | 'settings';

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
  reference: string;
  setReference: (r: string) => void;
};

const Ctx = createContext<Store | null>(null);
export const useApp = () => useContext(Ctx)!;

const TRIP_KEY = 'trip.v1';
const EMAIL_KEY = 'conciergeEmail.v1';
const FORM_KEY = 'web3formsKey.v1';
const isWeb = Platform.OS === 'web';

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [trip, setTrip] = useState<Trip>(emptyTrip);
  const [stack, setStack] = useState<Screen[]>(['home']);
  const [emailOverride, setEmailOverride] = useState('');
  const [keyOverride, setKeyOverride] = useState('');
  const [reference, setReference] = useState('');
  const stackRef = useRef(stack);
  stackRef.current = stack;

  useEffect(() => {
    AsyncStorage.multiGet([TRIP_KEY, EMAIL_KEY, FORM_KEY])
      .then(([[, savedTrip], [, savedEmail], [, savedKey]]) => {
        // Consent is asked for on every request, so it is never restored.
        if (savedTrip) setTrip({ ...emptyTrip, ...JSON.parse(savedTrip), consent: false });
        if (savedEmail && config.allowInAppSettings) setEmailOverride(savedEmail);
        if (savedKey && config.allowInAppSettings) setKeyOverride(savedKey);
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

  // The stack lives in browser history on the web, so the phone's back gesture works there too.
  useEffect(() => {
    if (isWeb) {
      window.history.replaceState({ stack: ['home'] }, '');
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

  const set = useCallback((patch: Partial<Trip>) => setTrip((t) => ({ ...t, ...patch })), []);
  const clear = useCallback(() => setTrip(emptyTrip), []);
  const newTrip = useCallback(
    () =>
      setTrip((t) => ({
        ...t,
        specialty: null, country: null, hospitalId: null, doctor: null,
        departDate: null, returnDate: null, flightNote: '', stayNote: '', medicalNote: '', consent: false,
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
        web3formsKey: keyOverride || config.web3formsKey, saveDelivery, reference, setReference,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
