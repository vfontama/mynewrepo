import ArrowRight from 'lucide-react-native/icons/arrow-right';
import Settings from 'lucide-react-native/icons/settings';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import config from '../../concierge.config.json';
import { destinationName, findHospitals, hospitalById } from '../data';
import { Adire } from '../motifs';
import { specialties, specialtyById } from '../specialties';
import { ClearDetails } from '../ClearDetails';
import { useApp } from '../store';
import { wordScore } from '../text';
import { c, f } from '../theme';
import { Body, Heading, SearchBox, Small } from '../ui';

const FEATURED = 6;

export default function Home() {
  const { trip, set, go, resume } = useApp();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const words = query.trim().toLowerCase();
  const score = new Map(specialties.map((s) => [s.id, wordScore(`${s.plain} ${s.label} ${s.also}`, words)]));
  // The specialty matching the most words comes first.
  const matches = words ? specialties.filter((s) => score.get(s.id)).sort((a, b) => score.get(b.id)! - score.get(a.id)!) : specialties;
  const featured = words ? [] : matches.slice(0, FEATURED);
  const rest = words ? matches : matches.slice(FEATURED);

  const choose = (id: string) => {
    // A different specialty makes the earlier hospital choice out of date.
    set(id === trip.specialty ? { sentRef: '' } : { specialty: id, hospitalId: null, viewId: null, doctor: null, sentRef: '' });
    go('destination');
  };

  const chosen = hospitalById(trip.hospitalId);
  const count = (id: string) => {
    const n = findHospitals(id, null).length;
    return n === 1 ? '1 hospital' : `${n} hospitals`;
  };

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 32 }} keyboardShouldPersistTaps="handled">
      <View style={[st.hero, { paddingTop: insets.top + 14 }]}>
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <Adire opacity={0.17} />
        </View>
        <View style={st.topRow}>
          <Text style={st.brand}>{config.appName}</Text>
          {config.allowInAppSettings ? (
            <Pressable onPress={() => go('settings')} accessibilityRole="button" accessibilityLabel="Settings" style={st.gear}>
              <Settings color="#FFFFFF" size={22} />
            </Pressable>
          ) : null}
        </View>
        <Text accessibilityRole="header" style={st.heroTitle}>What do you need treatment for?</Text>
        <Text style={st.heroText}>We’ll help you find a hospital in India, Turkey, China or South Africa.</Text>
        <SearchBox value={query} onChange={setQuery} placeholder="Try “knee” or “cancer”" />
      </View>

      <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>
        {chosen && !words && !trip.sentRef ? (
          <Pressable onPress={resume} accessibilityRole="button" style={st.resume}>
            <View style={{ flex: 1 }}>
              <Text style={st.resumeTitle}>Continue your request</Text>
              <Small style={{ color: c.ink }}>
                {specialtyById(trip.specialty)?.label} at {chosen.name}, {destinationName(chosen.country)}. Not sent yet.
              </Small>
            </View>
            <ArrowRight color={c.ink} size={22} />
          </Pressable>
        ) : null}

        {featured.length > 0 ? (
          <View style={st.grid}>
            {featured.map((s) => (
              <Pressable
                key={s.id}
                onPress={() => choose(s.id)}
                accessibilityRole="button"
                style={({ pressed }) => [st.tile, pressed && { backgroundColor: c.indigoSoft }]}
              >
                <s.icon color={c.indigo} size={30} strokeWidth={1.75} />
                <View>
                  <Text style={st.tileTitle}>{s.plain}</Text>
                  <Small>{s.label}</Small>
                </View>
              </Pressable>
            ))}
          </View>
        ) : null}

        {!words ? <Heading style={{ marginTop: 26, marginBottom: 6 }}>More specialties</Heading> : null}
        {rest.map((s) => (
          <Pressable key={s.id} onPress={() => choose(s.id)} accessibilityRole="button" style={({ pressed }) => [st.row, pressed && { opacity: 0.6 }]}>
            <s.icon color={c.indigo} size={24} strokeWidth={1.75} />
            <View style={{ flex: 1 }}>
              <Text style={st.rowTitle}>{s.plain}</Text>
              <Small>{s.label === s.plain ? count(s.id) : `${s.label}, ${count(s.id)}`}</Small>
            </View>
            <ArrowRight color={c.muted} size={20} />
          </Pressable>
        ))}
        {words && matches.length === 0 ? (
          <Body style={{ color: c.muted }}>
            Nothing matches “{query}”. Try a body part, such as “heart”, or choose General surgery.
          </Body>
        ) : null}
        <Small style={{ marginTop: 28 }}>
          This app is for planned treatment. In an emergency, go to your nearest hospital.
        </Small>
        <View style={{ marginTop: 12 }}><ClearDetails /></View>
      </View>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  hero: { backgroundColor: c.indigoDeep, paddingHorizontal: 20, paddingBottom: 24, overflow: 'hidden' },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48 },
  brand: { fontFamily: f.display, fontSize: 19, color: c.marigold },
  gear: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', marginRight: -12 },
  heroTitle: { fontFamily: f.display, fontSize: 34, lineHeight: 38, letterSpacing: -0.6, color: '#FFFFFF', marginTop: 18, maxWidth: 340 },
  heroText: { fontFamily: f.body, fontSize: 16, lineHeight: 24, color: '#DCE0FF', marginTop: 10, marginBottom: 20, maxWidth: 360 },
  resume: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: c.marigold, borderRadius: 18, padding: 16, marginBottom: 16 },
  resumeTitle: { fontFamily: f.bold, fontSize: 16, color: c.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: { flexBasis: '45%', flexGrow: 1, minHeight: 132, borderRadius: 18, backgroundColor: c.surface, padding: 16, justifyContent: 'space-between', gap: 14 },
  tileTitle: { fontFamily: f.bold, fontSize: 17, lineHeight: 22, color: c.ink },
  row: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 16, borderBottomWidth: 1, borderBottomColor: c.line, paddingVertical: 10 },
  rowTitle: { fontFamily: f.bold, fontSize: 16, lineHeight: 22, color: c.ink },
});
