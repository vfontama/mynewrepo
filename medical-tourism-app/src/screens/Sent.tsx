import Check from 'lucide-react-native/icons/check';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { hospitalById } from '../data';
import { Adire } from '../motifs';
import { useApp } from '../store';
import { c, f } from '../theme';
import { Button } from '../ui';

export default function Sent() {
  const { trip, newTrip, restart } = useApp();
  const insets = useSafeAreaInsets();
  const by = trip.contactBy === 'Phone call' ? 'by phone' : trip.contactBy === 'Email' ? 'by email' : 'on WhatsApp';
  return (
    <View style={[st.wrap, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 24 }]}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none"><Adire opacity={0.17} /></View>
      <View style={st.middle}>
        <View style={st.tick}><Check color={c.indigoDeep} size={44} strokeWidth={3} /></View>
        <Text accessibilityRole="header" style={st.title}>Your request is with the concierge</Text>
        <Text style={st.text}>They have your plans for {hospitalById(trip.hospitalId)?.name ?? 'your treatment'} and will contact you {by}. Please wait to hear from them before you book flights or a place to stay.</Text>
        <Text style={st.refLabel}>Your reference</Text>
        <Text selectable style={st.ref}>{trip.sentRef}</Text>
      </View>
      <Button label="Start another search" kind="secondary" onPress={() => { newTrip(); restart(); }} />
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: c.indigoDeep, paddingHorizontal: 24 },
  middle: { flex: 1, justifyContent: 'center' },
  tick: { width: 84, height: 84, borderRadius: 42, backgroundColor: c.marigold, alignItems: 'center', justifyContent: 'center', marginBottom: 26 },
  title: { fontFamily: f.display, fontSize: 32, lineHeight: 37, letterSpacing: -0.5, color: '#FFFFFF' },
  text: { fontFamily: f.body, fontSize: 17, lineHeight: 26, color: '#DCE0FF', marginTop: 14 },
  refLabel: { fontFamily: f.medium, fontSize: 14, color: '#DCE0FF', marginTop: 30 },
  ref: { fontFamily: f.display, fontSize: 28, color: c.marigold, marginTop: 4 },
});
