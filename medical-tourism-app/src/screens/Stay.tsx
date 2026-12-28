import BedDouble from 'lucide-react-native/icons/bed-double';
import ExternalLink from 'lucide-react-native/icons/external-link';
import HouseIcon from 'lucide-react-native/icons/house';
import { Text, View } from 'react-native';
import { hospitalById } from '../data';
import { airbnbUrl, bookingUrl, googleHotelsUrl } from '../links';
import { useLookAround } from '../LookAround';
import { useApp } from '../store';
import { c, f } from '../theme';
import { Button, Chip, ChipRow, Field, Page, Small } from '../ui';

const types = ['Hotel', 'Serviced apartment', 'Guest house', 'No preference'];
const budgets = ['Under $40', '$40 to $80', '$80 to $150', 'Over $150'];

const Label = ({ children }: { children: string }) => (
  <Text style={{ fontFamily: f.bold, fontSize: 15, color: c.ink, marginBottom: 9 }}>{children}</Text>
);

export default function Stay() {
  const { trip, set, go, finishEdit } = useApp();
  const h = hospitalById(trip.hospitalId);
  const toDetails = finishEdit ?? (() => go('details'));
  const nextLabel = finishEdit ? 'Save and return to your request' : 'Continue to your details';
  const { look, sheets } = useLookAround('stay', { label: nextLabel, onPress: toDetails }, {
    label: 'Place you liked', placeholder: 'Name of the hotel or a link',
    value: trip.stayNote, onChange: (v) => set({ stayNote: v }),
  });
  if (!h) return <Page step={5} title="Choose a hospital first"><View /></Page>;
  return (
    <Page
      step={5}
      title="Plan your stay"
      intro={`Tell us what suits you near ${h.name}. The concierge will confirm dates before you book.`}
      footer={<Button label={nextLabel} onPress={toDetails} />}
    >
      <Label>What suits you best?</Label>
      <ChipRow>
        {types.map((t) => <Chip key={t} label={t} on={trip.stayType === t} onPress={() => set({ stayType: trip.stayType === t ? null : t })} />)}
      </ChipRow>
      <View style={{ height: 22 }} />
      <Label>Budget per night (US dollars)</Label>
      <ChipRow>
        {budgets.map((b) => <Chip key={b} label={b} on={trip.stayBudget === b} onPress={() => set({ stayBudget: trip.stayBudget === b ? null : b })} />)}
      </ChipRow>
      <View style={{ height: 22 }} />
      <Label>See places and prices (optional)</Label>
      <View style={{ gap: 10 }}>
        <Button label="Hotels near the hospital on Google" icon={BedDouble} kind="secondary" onPress={() => look({ name: 'Google Hotels', url: googleHotelsUrl(h) })} />
        {/* Airbnb has no listings in mainland China. */}
        {h.country !== 'CN' ? <Button label="Airbnb near the hospital" icon={HouseIcon} kind="secondary" onPress={() => look({ name: 'Airbnb', url: airbnbUrl(trip, h) })} /> : null}
        <Button label={`Booking.com in ${h.city}`} icon={ExternalLink} kind="secondary" onPress={() => look({ name: 'Booking.com', url: bookingUrl(trip, h) })} />
      </View>
      <Small style={{ marginTop: 10, marginBottom: 26 }}>
        {trip.returnDate
          ? `Your dates are filled in on ${h.country === 'CN' ? 'Booking.com' : 'Airbnb and Booking.com'}. Set them yourself on Google.`
          : 'Set your dates on the site that opens.'}
      </Small>
      <Field
        label="Place you liked"
        optional
        value={trip.stayNote}
        onChangeText={(v) => set({ stayNote: v })}
        placeholder="Name of the hotel or a link"
        hint="We’ll pass this to the concierge."
      />
      {sheets}
    </Page>
  );
}
