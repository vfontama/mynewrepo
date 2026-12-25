import Send from 'lucide-react-native/icons/send';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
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
  const { trip, set, go, conciergeEmail, web3formsKey } = useApp();
  const ref = useRef(trip.sentRef || newReference());
  const [busy, setBusy] = useState(false);
  const [tried, setTried] = useState(false);
  const [problem, setProblem] = useState<'none' | 'failed' | 'no-address' | 'mail-app'>('none');

  const openMailApp = () => {
    open(mailUrl(conciergeEmail, subjectFor(trip, ref.current), plainText(trip, ref.current)));
    setProblem('mail-app');
  };

  const send = async () => {
    setTried(true);
    if (!trip.consent || busy) return;
    if (!web3formsKey) return conciergeEmail ? openMailApp() : setProblem('no-address');
    setBusy(true);
    setProblem('none');
    const sent = await sendRequest(trip, ref.current, web3formsKey);
    setBusy(false);
    if (!sent) return setProblem('failed');
    set({ sentRef: ref.current });
    go('sent');
  };

  return (
    <Page
      step={7}
      title="Check and send"
      intro={trip.sentRef ? `Already sent. Your reference is ${trip.sentRef}.` : `Not sent yet. Press Send below when this looks right. It goes to the ${config.appName} concierge, who will contact you before anything is booked.`}
      footer={
        <>
          {problem === 'no-address' ? (
            <Notice tone="bad">The concierge’s contact hasn’t been set up, so nothing was sent. Add it in Settings, on the first screen.</Notice>
          ) : null}
          {problem === 'mail-app' ? (
            <Notice>Your email app should now show the request, ready to go. Press send there to finish.</Notice>
          ) : null}
          {problem === 'failed' ? (
            <>
              <Notice tone="bad">
                Your request was not sent. Check your internet connection and press Send again{conciergeEmail ? ', or send it from your own email app' : ''}.
              </Notice>
              {conciergeEmail ? <Button label="Send from my email app" kind="secondary" onPress={openMailApp} /> : null}
            </>
          ) : null}
          <CheckRow
            label={`I agree to ${config.appName} using these details, including medical information, to arrange my trip.${web3formsKey ? ' Sent through Web3Forms, which keeps a copy.' : ''}`}
            on={trip.consent}
            onPress={() => set({ consent: !trip.consent })}
            error={tried && !trip.consent ? 'Tick this box, then press Send.' : undefined}
          />
          <Button
            label={busy ? 'Sending…' : trip.sentRef ? 'Send again' : web3formsKey || !conciergeEmail ? 'Send to concierge' : 'Send from my email app'}
            icon={Send}
            disabled={busy}
            onPress={send}
          />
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
    </Page>
  );
}

const st = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  edit: { fontFamily: f.bold, color: c.indigo, paddingVertical: 10, paddingLeft: 20 },
  row: { marginTop: 10 },
});
