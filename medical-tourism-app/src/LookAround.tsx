import ArrowRight from 'lucide-react-native/icons/arrow-right';
import Eye from 'lucide-react-native/icons/eye';
import HandCoins from 'lucide-react-native/icons/hand-coins';
import Undo2 from 'lucide-react-native/icons/undo-2';
import { useState } from 'react';
import { Platform, ScrollView, View } from 'react-native';
import { browse } from './links';
import { useApp, type Away } from './store';
import { Body, Button, Field, Point, Sheet } from './ui';

export type Site = { name: string; url: string };

const howToReturn =
  Platform.OS === 'web'
    ? 'To come back, close that tab or switch back to this one. Android’s Back button works too. Your place here is saved.'
    : 'To come back, close the page with the button at the top of the screen. Your place here is saved.';

/**
 * Wraps a trip out to a search site. Before leaving, it says to look and not book, and how to return.
 * On return, the person finds a sheet that takes a note of what they liked and moves them on.
 */
export function useLookAround(step: Away['step'], next: { label: string; onPress: () => void }, note: {
  label: string; placeholder: string; value: string; onChange: (v: string) => void;
}) {
  const { away, setAway } = useApp();
  const [leaving, setLeaving] = useState<Site | null>(null);

  const leave = async (site: Site) => {
    setLeaving(null);
    // On the web this returns at once, so the welcome-back sheet is already waiting behind the new tab.
    await browse(site.url);
    setAway({ step, site: site.name });
  };

  const sheets = leaving ? (
    <Sheet title={`Look at ${leaving.name}`} onClose={() => setLeaving(null)}>
      <View style={{ paddingTop: 8 }}>
        <Point icon={Eye}>See what’s available and what it costs. Note anything you like.</Point>
        <Point icon={HandCoins}>Please don’t book or pay yet. The concierge confirms your hospital dates first.</Point>
        <Point icon={Undo2}>{howToReturn}</Point>
        <Button label={`Open ${leaving.name}`} onPress={() => leave(leaving)} />
      </View>
    </Sheet>
  ) : away?.step === step ? (
    <Sheet title="Welcome back" onClose={() => setAway(null)}>
      <ScrollView keyboardShouldPersistTaps="handled">
        <Body style={{ marginBottom: 16 }}>Did you see something you like on {away.site}? Tell the concierge, or leave this blank.</Body>
        <Field label={note.label} optional value={note.value} onChangeText={note.onChange} placeholder={note.placeholder} />
        <View style={{ gap: 8 }}>
          <Button label={next.label} icon={ArrowRight} onPress={() => { setAway(null); next.onPress(); }} />
          <Button label="Keep looking" kind="quiet" onPress={() => setAway(null)} />
        </View>
      </ScrollView>
    </Sheet>
  ) : null;

  return { look: setLeaving, sheets };
}
