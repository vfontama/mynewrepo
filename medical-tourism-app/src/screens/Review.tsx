import Send from 'lucide-react-native/icons/send';
import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import config from '../../concierge.config.json';
import { buildSections, newReference, plainText, sendRequest, subjectFor } from '../email';
import { mailUrl, open } from '../links';
import { useApp, type Screen } from '../store';
import { c, f } from '../theme';
import { Body, Button, Card, CheckRow, Heading, Notice, Page, Small } from '../ui';

const editScreen: Record<string, Screen> = {
  Patient: 'details', Carer: 'details', Treatment: 'details', Hospital: 'hospital', Travel: 'flights', Accommodation: 'stay',
};

export default function Review() {
  const { trip, set, go, conciergeEmail, setReference } = useApp();
  const ref = useRef(newReference());
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);
  const [tried, setTried] = useState(false);
  const [problem, setProblem] = useState<'none' | 'activation' | 'failed' | 'no-address'>('none');

  // The setting can hold a FormSubmit code instead of an address, which a mail app can't use.
  const hasAddress = conciergeEmail.includes('@');

  const send = async () => {
    setTried(true);
    if (!trip.consent || busy) return;
    if (!conciergeEmail) return setProblem('no-address');
    setBusy(true);
    setProblem('none');
    const timer = setTimeout(() => setSlow(true), 8000);
    const result = await sendRequest(trip, ref.current, conciergeEmail);
    clearTimeout(timer);
    setSlow(false);
    setBusy(false);
    if (!result.ok) return setProblem(result.reason);
    setReference(ref.current);
    go('sent');
  };

  return (
    <Page
      step={7}
      title="Check and send"
      intro={`This goes to the ${config.appName} concierge, who will help with the hospital, flights and your stay.`}
      footer={
        <>
          {problem === 'no-address' ? (
            <Notice tone="bad">No concierge email address has been set up, so nothing was sent. Add one in Settings, on the first screen.</Notice>
          ) : null}
          {problem === 'activation' ? (
            <Notice tone="bad">Not delivered yet. {hasAddress ? conciergeEmail : 'The concierge'} needs to open the activation email it has just received. After that, press Send again.</Notice>
          ) : null}
          {problem === 'failed' ? (
            <>
              <Notice tone="bad">Your request was not sent. Check your internet connection and press Send again{hasAddress ? ', or send it from your own email app' : ''}.</Notice>
              {hasAddress ? <Button label="Send from my email app" kind="secondary" onPress={() => open(mailUrl(conciergeEmail, subjectFor(trip, ref.current), plainText(trip, ref.current)))} /> : null}
            </>
          ) : null}
          {tried && !trip.consent ? <Text accessibilityLiveRegion="polite" style={st.need}>Tick the box above to agree, then send</Text> : null}
          {slow ? <Small accessibilityLiveRegion="polite" style={{ textAlign: 'center' }}>Still sending. This can take up to two minutes, so please keep the app open.</Small> : null}
          <Button label={busy ? 'Sending…' : 'Send to concierge'} icon={Send} disabled={busy} onPress={send} />
        </>
      }
    >
      {buildSections(trip).map((sec) => (
        <Card key={sec.title}>
          <View style={st.head}>
            <Heading>{sec.title}</Heading>
            <Body accessibilityRole="button" accessibilityLabel={`Edit ${sec.title.toLowerCase()}`} onPress={() => go(editScreen[sec.title])} style={st.edit}>Edit</Body>
          </View>
          {sec.rows.map(([k, v]) => (
            <View key={k} style={st.row}>
              <Small>{k}</Small>
              <Body>{v}</Body>
            </View>
          ))}
        </Card>
      ))}
      <CheckRow
        label={`I agree to ${config.appName} using these details, including the medical information, to arrange this trip. They are sent by email through an outside form service.`}
        on={trip.consent}
        onPress={() => set({ consent: !trip.consent })}
        error={tried && !trip.consent ? 'Tick this box so we can send your request.' : undefined}
      />
    </Page>
  );
}

const st = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  edit: { fontFamily: f.bold, color: c.indigo, paddingVertical: 10, paddingLeft: 20 },
  need: { fontFamily: f.medium, fontSize: 15, color: c.red, textAlign: 'center' },
  row: { marginTop: 10 },
});
