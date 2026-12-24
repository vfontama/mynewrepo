import BadgeCheck from 'lucide-react-native/icons/badge-check';
import MapPin from 'lucide-react-native/icons/map-pin';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { destinationName, findHospitals, ratingFrom, shortSource, sortBySource, sourcesFor } from '../data';
import { specialtyById } from '../specialties';
import { useApp } from '../store';
import { c, f } from '../theme';
import { Body, Button, Chip, ChipScroller, Page, RatingLine, SearchBox, Small } from '../ui';

export default function Hospitals() {
  const { trip, set, go } = useApp();
  const [query, setQuery] = useState('');
  const [city, setCity] = useState<string | null>(null);
  const [sortSource, setSortSource] = useState<string | null>(null);
  const [jci, setJci] = useState(false);
  const all = findHospitals(trip.specialty, trip.country);
  const cities = [...new Set(all.map((h) => h.city))].sort();
  const isJci = (list: string[]) => list.some((a) => /\bJCI\b/i.test(a));
  const sources = sourcesFor(all);
  const sortedBy = sortSource ?? sources[0] ?? null;
  const words = query.trim().toLowerCase();
  const matching = all
    .filter((h) => (!city || h.city === city) && (!jci || isJci(h.accreditations)))
    .filter((h) => `${h.name} ${h.city} ${h.address ?? ''}`.toLowerCase().includes(words));
  const shown = sortBySource(matching, sortedBy);
  const reset = () => { setQuery(''); setCity(null); setJci(false); };

  return (
    <Page
      step={3}
      title={`${specialtyById(trip.specialty)?.label ?? 'Specialist'} hospitals in ${destinationName(trip.country)}`}
    >
      <SearchBox value={query} onChange={setQuery} placeholder="Hospital name or city" />
      <View style={{ marginTop: 12, marginBottom: 14 }}>
        <ChipScroller>
          {all.some((h) => isJci(h.accreditations)) ? (
            <Chip label="JCI accredited" on={jci} onPress={() => setJci(!jci)} />
          ) : null}
          {cities.length > 1
            ? cities.map((x) => <Chip key={x} label={x} on={city === x} onPress={() => setCity(city === x ? null : x)} />)
            : null}
        </ChipScroller>
      </View>
      {sources.length > 1 ? (
        <View style={{ marginBottom: 18 }}>
          <Text style={st.sortLabel}>Rank by</Text>
          <ChipScroller>
            {sources.map((s) => <Chip key={s} label={shortSource(s)} on={s === sortedBy} onPress={() => setSortSource(s)} />)}
          </ChipScroller>
        </View>
      ) : null}
      <Small style={{ marginBottom: 10 }}>
        {shown.length === 1 ? '1 hospital' : `${shown.length} hospitals`}
        {shown.length > 1 && sortedBy ? `, best on ${shortSource(sortedBy)} first` : ''}
      </Small>
      {shown.map((h) => (
        <Pressable
          key={h.id}
          onPress={() => {
            set(h.id === trip.hospitalId ? {} : { hospitalId: h.id, doctor: null });
            go('hospital');
          }}
          accessibilityRole="button"
          style={({ pressed }) => [st.card, pressed && { backgroundColor: c.indigoSoft }]}
        >
          <Text style={st.name}>{h.name}</Text>
          <RatingLine
            rating={ratingFrom(h, sortedBy) ?? h.ratings[0]}
            ranking={h.rankings?.find((r) => r.source === sortedBy) ?? (h.ratings.length ? undefined : h.rankings?.[0])}
          />
          <View style={st.meta}>
            <View style={st.metaItem}><MapPin color={c.muted} size={16} /><Small>{h.city}</Small></View>
            {h.accreditations.length > 0 ? (
              <View style={[st.metaItem, { flexShrink: 1 }]}>
                <BadgeCheck color={c.green} size={16} />
                <Small numberOfLines={1} style={{ color: c.green, flexShrink: 1 }}>{h.accreditations.slice(0, 2).join(', ')}</Small>
              </View>
            ) : null}
          </View>
        </Pressable>
      ))}
      {shown.length === 0 ? (
        <View style={{ gap: 14, marginTop: 8 }}>
          <Body>No hospital matches those filters.</Body>
          <Button label="Clear filters" kind="secondary" onPress={reset} />
        </View>
      ) : null}
    </Page>
  );
}

const st = StyleSheet.create({
  sortLabel: { fontFamily: f.bold, fontSize: 15, color: c.ink, marginBottom: 8 },
  card: { backgroundColor: c.surface, borderRadius: 18, padding: 18, marginBottom: 12, gap: 8 },
  name: { fontFamily: f.bold, fontSize: 18, lineHeight: 24, color: c.ink },
  meta: { flexDirection: 'row', gap: 16 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
});
