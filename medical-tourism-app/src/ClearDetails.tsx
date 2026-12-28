import { useState } from 'react';
import config from '../concierge.config.json';
import { useApp } from './store';
import { Body, Button, Sheet } from './ui';

/** Lets anyone wipe their answers from a shared phone. Shown only when there is something to wipe. */
export function ClearDetails() {
  const { trip, clear } = useApp();
  const [asking, setAsking] = useState(false);
  const saved = [trip.hospitalId, trip.name, trip.email, trip.phone, trip.whatsapp, trip.city, trip.address, trip.age, trip.medicalNote, trip.carerName, trip.carerRelation, trip.flightNote, trip.stayNote];
  if (!saved.some(Boolean)) return null;
  return (
    <>
      <Button label="Clear my details from this phone" kind="quiet" onPress={() => setAsking(true)} />
      {asking ? (
        <Sheet title="Clear your details?" onClose={() => setAsking(false)}>
          <Body style={{ marginBottom: 16 }}>
            This removes the answers and choices {config.appName} has saved on this phone. It doesn’t cancel a request you have already sent.
          </Body>
          <Button label="Clear my details" onPress={() => { clear(); setAsking(false); }} />
          <Button label="Keep them" kind="quiet" onPress={() => setAsking(false)} />
        </Sheet>
      ) : null}
    </>
  );
}
