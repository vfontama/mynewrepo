import Minus from 'lucide-react-native/icons/minus';
import Plane from 'lucide-react-native/icons/plane';
import Plus from 'lucide-react-native/icons/plus';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { hospitalById } from '../data';
import { addDays } from '../dates';
import { flightsUrl } from '../links';
import { useLookAround } from '../LookAround';
import { homes } from '../places';
import { useApp } from '../store';
import { c, f } from '../theme';
import { Button, CheckRow, DateField, Field, Notice, Page, Select, Small } from '../ui';

const airports = homes.flatMap((h) => h.airports.map((a) => ({ value: a.iata, label: `${a.city} (${a.iata})`, detail: h.name, home: h.code })));

export default function Flights() {
  const { trip, set, go, finishEdit } = useApp();
  const h = hospitalById(trip.hospitalId);
  const [tried, setTried] = useState(false);
  const [openReturn, setOpenReturn] = useState(!!trip.departDate && !trip.returnDate);
  const toStay = finishEdit ?? (() => go('stay'));
  const nextLabel = finishEdit ? 'Save and return to your request' : 'Continue to your stay';
  const { look, sheets } = useLookAround('flights', { label: nextLabel, onPress: toStay }, {
    label: 'Flight you liked', placeholder: 'Airline, flight number or price',
    value: trip.flightNote, onChange: (v) => set({ flightNote: v }),
  });
  if (!h) return <Page step={4} title="Choose a hospital first"><View /></Page>;

  const search = () => {
    setTried(true);
    if (trip.fromAirport && trip.departDate && (openReturn || trip.returnDate)) look({ name: 'Google Flights', url: flightsUrl(trip, h) });
  };

  return (
    <Page
      step={4}
      title="Plan your flights"
      intro={`To ${h.city}${h.airport ? ` (${h.airport})` : ''}, for ${h.name}. Just plan for now. The concierge will confirm dates before you book.`}
      footer={<Button label={trip.departDate || finishEdit ? nextLabel : 'Skip flights for now'} onPress={toStay} />}
    >
      {trip.datesPassed ? <Notice>Your earlier travel dates have passed, so we removed them. Choose new ones.</Notice> : null}
      <Select
        label="Flying from"
        value={trip.fromAirport}
        options={airports}
        placeholder="Choose your airport"
        searchLabel="City or country"
        error={tried && !trip.fromAirport ? 'Choose the airport you will leave from.' : undefined}
        onChange={(v) => {
          const home = airports.find((a) => a.value === v)!.home;
          set({ fromAirport: v, homeCountry: trip.homeCountry || home });
        }}
      />
      <DateField
        label="Leaving"
        value={trip.departDate}
        error={tried && !trip.departDate ? 'Choose the day you want to leave.' : undefined}
        onChange={(v) => set({ departDate: v, datesPassed: false, returnDate: trip.returnDate && trip.returnDate <= v ? null : trip.returnDate })}
      />
      {!openReturn ? (
        <DateField
          label="Returning"
          value={trip.returnDate}
          min={trip.departDate ? addDays(trip.departDate, 1) : undefined}
          error={tried && !trip.returnDate ? 'Choose a return date, or tick the box below.' : undefined}
          onChange={(v) => set({ returnDate: v })}
        />
      ) : null}
      <CheckRow
        label="I don’t know my return date yet"
        on={openReturn}
        onPress={() => { setOpenReturn(!openReturn); set({ returnDate: null }); }}
      />
      <View style={st.travellers}>
        <View style={{ flex: 1 }}>
          <Text style={st.label}>Travellers</Text>
          <Small>Patient and anyone going with them</Small>
        </View>
        <Pressable style={st.step} disabled={trip.travellers <= 1} onPress={() => set({ travellers: trip.travellers - 1 })} accessibilityRole="button" accessibilityLabel="Fewer travellers">
          <Minus color={trip.travellers <= 1 ? '#A9AFC9' : c.indigo} size={22} />
        </Pressable>
        <Text style={st.count} accessibilityLiveRegion="polite">{trip.travellers}</Text>
        <Pressable style={st.step} disabled={trip.travellers >= 9} onPress={() => set({ travellers: trip.travellers + 1 })} accessibilityRole="button" accessibilityLabel="More travellers">
          <Plus color={trip.travellers >= 9 ? '#A9AFC9' : c.indigo} size={22} />
        </Pressable>
      </View>
      <Button label="See flights and prices" kind="secondary" icon={Plane} onPress={search} />
      <Small style={{ marginTop: 10, marginBottom: 24 }}>
        Optional. Opens Google Flights with your route and dates.{trip.travellers > 1 ? ` Prices there are for one person until you set ${trip.travellers} passengers.` : ''}
      </Small>
      <Field
        label="Flight you liked"
        optional
        value={trip.flightNote}
        onChangeText={(v) => set({ flightNote: v })}
        placeholder="Airline, flight number or price"
        hint="We’ll pass this to the concierge."
      />
      {sheets}
    </Page>
  );
}

const st = StyleSheet.create({
  travellers: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 22 },
  label: { fontFamily: f.bold, fontSize: 15, lineHeight: 20, color: c.ink },
  step: { width: 48, height: 48, borderRadius: 14, backgroundColor: c.indigoSoft, alignItems: 'center', justifyContent: 'center' },
  count: { fontFamily: f.bold, fontSize: 19, color: c.ink, minWidth: 34, textAlign: 'center' },
});
