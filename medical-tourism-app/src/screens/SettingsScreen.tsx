import { useState } from 'react';
import app from '../../app.json';
import config from '../../concierge.config.json';
import { useApp } from '../store';
import { Button, Field, Heading, Notice, Page, Small } from '../ui';
import { isEmail } from '../validate';

const isKey = (v: string) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);

export default function SettingsScreen() {
  const { conciergeEmail, web3formsKey, saveDelivery, clear } = useApp();
  const [email, setEmail] = useState(conciergeEmail);
  const [key, setKey] = useState(web3formsKey);
  const [state, setState] = useState<'editing' | 'checked' | 'saved'>('editing');
  const [cleared, setCleared] = useState(false);
  const badEmail = !!email.trim() && !isEmail(email.trim());
  const badKey = !!key.trim() && !isKey(key.trim());

  const save = () => {
    if (badEmail || badKey) return setState('checked');
    saveDelivery(email.trim(), key.trim());
    setState('saved');
  };

  return (
    <Page title="Settings" intro="Where patient requests go. Changes apply to this phone only.">
      <Field
        label="Web3Forms access key"
        optional
        value={key}
        onChangeText={(v) => { setKey(v); setState('editing'); }}
        autoCapitalize="none"
        autoCorrect={false}
        hint="With a key, requests go straight to the concierge’s inbox."
        error={state === 'checked' && badKey ? 'Paste the whole key: 36 letters, numbers and dashes.' : undefined}
      />
      <Field
        label="Concierge email address"
        optional
        value={email}
        onChangeText={(v) => { setEmail(v); setState('editing'); }}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        placeholder="concierge@example.com"
        hint="Without a key, the patient’s own email app opens with the request addressed here."
        error={state === 'checked' && badEmail ? 'Enter a full email address.' : undefined}
      />
      <Button label="Save" onPress={save} />
      {key.trim() !== config.web3formsKey ? <Button label="Put back the built-in key" kind="quiet" onPress={() => { setKey(config.web3formsKey); setState('editing'); }} /> : null}
      {state === 'saved' ? <Notice>Saved.</Notice> : null}
      <Heading style={{ marginTop: 32, marginBottom: 8 }}>Your information</Heading>
      <Small style={{ marginBottom: 14 }}>Removes the details and choices {config.appName} has saved on this phone.</Small>
      <Button label={cleared ? 'Details cleared' : 'Clear my details'} kind="secondary" disabled={cleared} onPress={() => { clear(); setCleared(true); }} />
      <Small style={{ marginTop: 24 }}>Version {app.expo.version}</Small>
    </Page>
  );
}
