import ExternalLink from 'lucide-react-native/icons/external-link';
import Globe from 'lucide-react-native/icons/globe';
import Mail from 'lucide-react-native/icons/mail';
import MapPin from 'lucide-react-native/icons/map-pin';
import MessageCircle from 'lucide-react-native/icons/message-circle';
import Phone from 'lucide-react-native/icons/phone';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { destinationName, hospitalById, type Hospital } from '../data';
import { showDate } from '../dates';
import { callUrl, mailUrl, mapUrl, open, whatsappUrl } from '../links';
import { CountryMotif, countryTint } from '../motifs';
import { specialtyById } from '../specialties';
import { useApp } from '../store';
import { c, f } from '../theme';
import { Body, Button, Card, Chip, Heading, Page, RatingLine, Small, type IconType } from '../ui';

function ContactRow({ icon: Icon, label, value, onPress, tint = c.indigo, bg = c.indigoSoft }: {
  icon: IconType; label: string; value: string; onPress: () => void; tint?: string; bg?: string;
}) {
  return (
    <Pressable onPress={onPress} accessibilityRole="link" style={({ pressed }) => [st.contact, pressed && { opacity: 0.6 }]}>
      <View style={[st.contactIcon, { backgroundColor: bg }]}><Icon color={tint} size={22} /></View>
      <View style={{ flex: 1 }}>
        <Text style={st.contactLabel}>{label}</Text>
        <Small>{value}</Small>
      </View>
    </Pressable>
  );
}

const hostOf = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0];

export default function HospitalDetail() {
  const { trip } = useApp();
  const hospital = hospitalById(trip.viewId ?? trip.hospitalId);
  return hospital ? <Detail h={hospital} /> : <Page step={3} title="Choose a hospital first"><Body>Go back and pick a hospital from the list.</Body></Page>;
}

function Detail({ h }: { h: Hospital }) {
  const { trip, set, go, finishEdit } = useApp();
  // Looking at a page changes nothing. Choosing the hospital, or a doctor there, does.
  const chosen = trip.hospitalId === h.id;
  const choose = () => {
    if (!chosen) set({ hospitalId: h.id, doctor: null });
    if (finishEdit) finishEdit();
    else go('flights');
  };
  const specialty = specialtyById(trip.specialty);
  const hello =
    `Hello ${h.name}. I am looking for ${specialty?.label ?? 'specialist'} treatment and live outside ${destinationName(h.country)}. ` +
    'Please could you tell me about the cost, how soon I could be seen, and which medical reports you need?';
  const doctors = h.doctors.filter((d) => d.specialty === trip.specialty);
  const missing = [!h.phone && 'telephone number', !h.whatsapp && 'WhatsApp number', !h.email && 'email address'].filter(Boolean);

  return (
    <Page step={3} title={h.name} footer={
      <>
        <Button label="Choose this hospital" onPress={choose} />
        {finishEdit && chosen ? <Button label="See other hospitals" kind="quiet" onPress={() => go('hospitals')} /> : null}
      </>
    }>
      <View style={[st.band, { backgroundColor: countryTint[h.country].bg }]}>
        <CountryMotif code={h.country} />
      </View>
      <View style={{ gap: 6 }}>
        {h.ratings.length === 0 && !h.rankings?.length ? <RatingLine /> : null}
        {h.ratings.map((r) => <RatingLine key={r.source} rating={r} />)}
        {h.rankings?.map((r) => <RatingLine key={r.source} ranking={r} />)}
      </View>
      {h.accreditations.length > 0 ? (
        <Small style={{ marginTop: 6, color: c.green }}>Accredited by {h.accreditations.join(', ')}</Small>
      ) : null}
      {h.summary ? <Body style={{ marginTop: 12 }}>{h.summary}</Body> : null}

      <Heading style={st.section}>Contact the hospital</Heading>
      <Card style={{ paddingVertical: 6 }}>
        {h.whatsapp ? <ContactRow icon={MessageCircle} label="WhatsApp" value={h.whatsapp} tint={c.green} bg={c.greenSoft} onPress={() => open(whatsappUrl(h.whatsapp!, hello))} /> : null}
        {h.phone ? <ContactRow icon={Phone} label="Call" value={h.phone} onPress={() => open(callUrl(h.phone!))} /> : null}
        {h.email ? <ContactRow icon={Mail} label="Email" value={h.email} onPress={() => open(mailUrl(h.email!, `${specialty?.label ?? 'Treatment'} enquiry from an international patient`, hello))} /> : null}
        <ContactRow icon={MapPin} label="Directions" value={h.address ?? h.city} onPress={() => open(mapUrl(h))} />
        {h.internationalPage || h.website ? (
          <ContactRow
            icon={Globe}
            label={h.internationalPage ? 'International patients page' : 'Website'}
            value={hostOf((h.internationalPage ?? h.website)!)}
            onPress={() => open((h.internationalPage ?? h.website)!)}
          />
        ) : null}
      </Card>
      {h.contactNote ? <Small style={{ marginBottom: 6 }}>{h.contactNote}</Small> : null}
      {missing.length > 0 ? <Small>We couldn’t find a published {missing.join(' or ')} for this hospital.</Small> : null}

      {doctors.length > 0 || h.doctorsUrl ? <Heading style={st.section}>{specialty?.label} doctors</Heading> : null}
      {doctors.map((d) => {
        const on = chosen && trip.doctor === d.name;
        return (
          <Card key={d.name} style={{ marginBottom: 10 }}>
            <Text style={st.contactLabel}>{d.name}</Text>
            {d.title ? <Small>{d.title}</Small> : null}
            <View style={st.doctorActions}>
              <Chip label={on ? 'Preferred doctor' : 'Prefer this doctor'} on={on} onPress={() => set({ hospitalId: h.id, doctor: on ? null : d.name })} />
              {d.url ? <Chip label="View profile" on={false} onPress={() => open(d.url!)} /> : null}
            </View>
          </Card>
        );
      })}
      {h.doctorsUrl ? <Button label="Find a doctor on their website" kind="secondary" icon={ExternalLink} onPress={() => open(h.doctorsUrl!)} /> : null}

      <Heading style={st.section}>Specialties</Heading>
      <Body>{h.specialties.map((s) => specialtyById(s)?.label).filter(Boolean).join(', ')}</Body>
      <Small style={{ marginTop: 20 }}>
        {h.checkedOn ? `Details checked ${showDate(h.checkedOn)}. ` : ''}Please confirm costs and availability with the hospital.
      </Small>
    </Page>
  );
}

const st = StyleSheet.create({
  band: { height: 72, borderRadius: 18, overflow: 'hidden', marginBottom: 16 },
  section: { marginTop: 28, marginBottom: 12 },
  contact: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64, paddingVertical: 10 },
  contactIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  contactLabel: { fontFamily: f.bold, fontSize: 16, lineHeight: 22, color: c.ink },
  doctorActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
});
