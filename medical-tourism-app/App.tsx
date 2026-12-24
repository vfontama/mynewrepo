import { BricolageGrotesque_700Bold } from '@expo-google-fonts/bricolage-grotesque/700Bold';
import { InstrumentSans_400Regular } from '@expo-google-fonts/instrument-sans/400Regular';
import { InstrumentSans_500Medium } from '@expo-google-fonts/instrument-sans/500Medium';
import { InstrumentSans_600SemiBold } from '@expo-google-fonts/instrument-sans/600SemiBold';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import type { ComponentType } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Destination from './src/screens/Destination';
import Details from './src/screens/Details';
import Flights from './src/screens/Flights';
import Home from './src/screens/Home';
import HospitalDetail from './src/screens/HospitalDetail';
import Hospitals from './src/screens/Hospitals';
import Review from './src/screens/Review';
import Sent from './src/screens/Sent';
import SettingsScreen from './src/screens/SettingsScreen';
import Stay from './src/screens/Stay';
import { AppProvider, useApp, type Screen } from './src/store';
import { c, MAX_WIDTH } from './src/theme';

const screens: Record<Screen, ComponentType> = {
  home: Home,
  destination: Destination,
  hospitals: Hospitals,
  hospital: HospitalDetail,
  flights: Flights,
  stay: Stay,
  details: Details,
  review: Review,
  sent: Sent,
  settings: SettingsScreen,
};

function Current() {
  const { screen } = useApp();
  const Active = screens[screen];
  return (
    <>
      <StatusBar style={screen === 'home' || screen === 'sent' ? 'light' : 'dark'} />
      <Active key={screen} />
    </>
  );
}

export default function App() {
  const [loaded, failed] = useFonts({
    BricolageGrotesque_700Bold,
    InstrumentSans_400Regular,
    InstrumentSans_500Medium,
    InstrumentSans_600SemiBold,
  });
  // If a font can't load on a poor connection, carry on with the system font.
  if (!loaded && !failed) return <View style={st.outer} />;
  return (
    <SafeAreaProvider>
      <View style={st.outer}>
        <View style={st.phone}>
          <AppProvider>
            <Current />
          </AppProvider>
        </View>
      </View>
    </SafeAreaProvider>
  );
}

const st = StyleSheet.create({
  outer: { flex: 1, alignItems: 'center', backgroundColor: '#E4E8F5' },
  phone: { flex: 1, width: '100%', maxWidth: MAX_WIDTH, backgroundColor: c.bg },
});
