import ArrowRight from 'lucide-react-native/icons/arrow-right';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { destinations, findHospitals } from '../data';
import { CountryMotif, countryTint } from '../motifs';
import { specialtyById } from '../specialties';
import { useApp } from '../store';
import { f } from '../theme';
import { Page } from '../ui';

export default function Destination() {
  const { trip, set, go } = useApp();
  const specialty = specialtyById(trip.specialty);
  return (
    <Page step={2} title="Where would you like to go?" intro={`Countries with ${specialty?.label ?? 'specialist'} hospitals on our list.`}>
      {destinations.map((d) => {
        const found = findHospitals(trip.specialty, d.code);
        const n = found.length;
        const cities = [...new Set(found.map((h) => h.city))].slice(0, 4).join(', ');
        return (
          <Pressable
            key={d.code}
            disabled={n === 0}
            onPress={() => {
              set(d.code === trip.country ? {} : { country: d.code, hospitalId: null, viewId: null, doctor: null });
              go('hospitals');
            }}
            accessibilityRole="button"
            style={({ pressed }) => [st.card, { backgroundColor: countryTint[d.code].bg, opacity: n === 0 ? 0.45 : pressed ? 0.88 : 1 }]}
          >
            <View style={st.motif} pointerEvents="none"><CountryMotif code={d.code} /></View>
            <View style={st.text}>
              <Text style={st.name}>{d.name}</Text>
              <Text style={st.note}>{cities}</Text>
              <View style={st.countRow}>
                <Text style={st.count}>{n === 0 ? 'None listed yet' : n === 1 ? '1 hospital' : `${n} hospitals`}</Text>
                {n > 0 ? <ArrowRight color="#FFFFFF" size={20} /> : null}
              </View>
            </View>
          </Pressable>
        );
      })}
    </Page>
  );
}

const st = StyleSheet.create({
  card: { borderRadius: 22, minHeight: 136, marginBottom: 14, overflow: 'hidden', flexDirection: 'row' },
  motif: { position: 'absolute', right: 0, top: 0, bottom: 0, width: 96 },
  text: { flex: 1, padding: 18, marginRight: 96, justifyContent: 'space-between' },
  name: { fontFamily: f.display, fontSize: 25, lineHeight: 30, color: '#FFFFFF' },
  note: { fontFamily: f.body, fontSize: 14, lineHeight: 20, color: '#FFFFFF' },
  countRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
  count: { fontFamily: f.bold, fontSize: 16, color: '#FFFFFF' },
});
