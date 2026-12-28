import { useState } from 'react';
import { Text, View } from 'react-native';
import { homeByCode, homes } from '../places';
import { useApp } from '../store';
import { c, f } from '../theme';
import { Button, CheckRow, Chip, ChipRow, Field, Heading, Notice, Page, Select } from '../ui';
import { checkDetails } from '../validate';

export default function Details() {
  const { trip, set, go, finishEdit } = useApp();
  const [tried, setTried] = useState(false);
  const e = tried ? checkDetails(trip) : {};
  const count = Object.keys(e).length;
  const dial = homeByCode(trip.homeCountry)?.dial;

  const next = () => {
    setTried(true);
    if (Object.keys(checkDetails(trip)).length > 0) return;
    if (finishEdit) finishEdit();
    else go('review');
  };

  return (
    <Page step={6} title="Your details" intro="So the concierge can reach you and plan the trip." footer={
      <>
        {count > 0 ? <Text accessibilityLiveRegion="polite" style={{ fontFamily: f.medium, fontSize: 15, color: c.red, textAlign: 'center' }}>
          {count === 1 ? '1 answer above needs fixing' : `${count} answers above need fixing`}
        </Text> : null}
        <Button label="Next: check and send" onPress={next} />
      </>
    }>
      <CheckRow label="I’m a carer filling this in for the patient" on={trip.forSomeoneElse} onPress={() => set({ forSomeoneElse: !trip.forSomeoneElse })} />
      {trip.forSomeoneElse ? (
        <>
          <Field label="Your name" value={trip.carerName} onChangeText={(v) => set({ carerName: v })} error={e.carerName} autoComplete="name" />
          <Field label="Your relationship to the patient" optional value={trip.carerRelation} onChangeText={(v) => set({ carerRelation: v })} placeholder="Daughter, husband, friend" />
        </>
      ) : null}

      <Field label="Patient’s full name" value={trip.name} onChangeText={(v) => set({ name: v })} error={e.name} hint="As written in their passport" autoComplete={trip.forSomeoneElse ? 'off' : 'name'} />
      <Field label="Patient’s age" optional value={trip.age} onChangeText={(v) => set({ age: v.replace(/\D/g, '').slice(0, 3) })} error={e.age} keyboardType="number-pad" />

      <Heading style={{ marginTop: 8, marginBottom: 14 }}>How to reach you</Heading>
      <Select
        label="Country you live in"
        value={trip.homeCountry || null}
        options={homes.map((h) => ({ value: h.code, label: h.name, detail: h.dial }))}
        placeholder="Choose your country"
        searchLabel="Country"
        error={e.homeCountry}
        onChange={(v) => set({ homeCountry: v })}
      />
      <Field label="Town or city" value={trip.city} onChangeText={(v) => set({ city: v })} error={e.city} />
      <Field label="Address" value={trip.address} onChangeText={(v) => set({ address: v })} error={e.address} autoComplete="street-address" />
      <Field label="Email address" value={trip.email} onChangeText={(v) => set({ email: v })} error={e.email} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" />
      <Field
        label="Telephone number"
        value={trip.phone}
        onChangeText={(v) => set({ phone: v })}
        error={e.phone}
        keyboardType="phone-pad"
        autoComplete="tel"
        hint={dial ? `We’ll add ${dial} for you.` : undefined}
      />
      <CheckRow label="This number is also on WhatsApp" on={trip.whatsappSame} onPress={() => set({ whatsappSame: !trip.whatsappSame })} />
      {!trip.whatsappSame ? (
        <Field label="WhatsApp number" value={trip.whatsapp} onChangeText={(v) => set({ whatsapp: v })} error={e.whatsapp} keyboardType="phone-pad" />
      ) : null}

      <Text style={{ fontFamily: f.bold, fontSize: 15, color: c.ink, marginBottom: 9 }}>Best way to reach you</Text>
      <ChipRow>
        {['WhatsApp', 'Phone call', 'Email'].map((x) => <Chip key={x} label={x} on={trip.contactBy === x} onPress={() => set({ contactBy: x })} />)}
      </ChipRow>
      <View style={{ height: 22 }} />
      <Field
        label="About the condition"
        optional
        multiline
        value={trip.medicalNote}
        onChangeText={(v) => set({ medicalNote: v })}
        placeholder="Diagnosis, treatment so far, or questions"
      />
      <Notice>Your answers stay on this phone until you send the request.</Notice>
    </Page>
  );
}
