import { useState } from 'react';
import config from '../../concierge.config.json';
import { useApp } from '../store';
import { Button, Field, Heading, Notice, Page, Small } from '../ui';

export default function SettingsScreen() {
  const { conciergeEmail, setConciergeEmail, clear } = useApp();
  const [email, setEmail] = useState(conciergeEmail.includes('@') ? conciergeEmail : '');
  const [message, setMessage] = useState('');
  const [cleared, setCleared] = useState(false);
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
  return (
    <Page title="Settings">
      <Field
        label="Concierge email address"
        value={email}
        onChangeText={(v) => { setEmail(v); setMessage(''); }}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        placeholder="concierge@example.com"
        hint="Patient requests are sent here. This changes it on this phone only."
        error={message === 'bad' ? 'Enter a full email address.' : undefined}
      />
      <Button label="Save address" onPress={() => {
        if (!valid) return setMessage('bad');
        setConciergeEmail(email.trim());
        setMessage('ok');
      }} />
      {message === 'ok' ? <Notice>Saved. The first request to a new address triggers an activation email. Open it once and later requests arrive normally.</Notice> : null}
      <Heading style={{ marginTop: 32, marginBottom: 8 }}>Your information</Heading>
      <Small style={{ marginBottom: 14 }}>Removes the details and choices {config.appName} has saved on this phone.</Small>
      <Button label={cleared ? 'Details cleared' : 'Clear my details'} kind="secondary" disabled={cleared} onPress={() => { clear(); setCleared(true); }} />
    </Page>
  );
}
