import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Award from 'lucide-react-native/icons/award';
import Check from 'lucide-react-native/icons/check';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import Search from 'lucide-react-native/icons/search';
import Star from 'lucide-react-native/icons/star';
import X from 'lucide-react-native/icons/x';
import { useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  type StyleProp, type TextInputProps, type TextProps, type TextStyle, type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { rankingText, type Ranking, type Rating } from './data';
import { fromIso, months, showDate, toIso, today } from './dates';
import { useApp } from './store';
import { c, f, MAX_WIDTH } from './theme';

export type IconType = typeof Check;

// The web build ignores accessibilityState, so it needs the matching aria attribute as well.
const pressedState = (on: boolean) => ({ accessibilityState: { selected: on }, 'aria-pressed': on });

type TProps = TextProps & { style?: StyleProp<TextStyle> };
export const Title = ({ style, ...p }: TProps) => <Text accessibilityRole="header" {...p} style={[st.title, style]} />;
export const Heading = ({ style, ...p }: TProps) => <Text accessibilityRole="header" {...p} style={[st.heading, style]} />;
export const Body = ({ style, ...p }: TProps) => <Text {...p} style={[st.body, style]} />;
export const Small = ({ style, ...p }: TProps) => <Text {...p} style={[st.small, style]} />;

const STEPS = 7;

/** Standard step screen: header with progress, scrolling content, and an action fixed at the bottom. */
export function Page({ step, title, intro, footer, children }: {
  step?: number; title: string; intro?: string; footer?: ReactNode; children: ReactNode;
}) {
  const { back } = useApp();
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={st.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[st.header, { paddingTop: insets.top + 6 }]}>
        <Pressable onPress={back} accessibilityRole="button" accessibilityLabel="Back" style={st.back}>
          <ArrowLeft color={c.ink} size={24} />
        </Pressable>
        {step ? (
          <View style={st.progress} accessible role="progressbar" aria-label={`Step ${step} of ${STEPS}`} aria-valuemin={1} aria-valuemax={STEPS} aria-valuenow={step}>
            {Array.from({ length: STEPS }, (_, i) => (
              <View key={i} style={[st.segment, i < step && { backgroundColor: c.indigo }]} />
            ))}
          </View>
        ) : (
          <View style={st.fill} />
        )}
        <Text style={st.stepText}>{step ? `${step} of ${STEPS}` : ''}</Text>
      </View>
      <ScrollView style={st.fill} contentContainerStyle={st.content} keyboardShouldPersistTaps="handled">
        <Title>{title}</Title>
        {intro ? <Body style={{ color: c.muted, marginTop: 6 }}>{intro}</Body> : null}
        <View style={{ marginTop: 20 }}>{children}</View>
      </ScrollView>
      {footer ? <View style={[st.footer, { paddingBottom: insets.bottom + 12 }]}>{footer}</View> : null}
    </KeyboardAvoidingView>
  );
}

export function Button({ label, onPress, kind = 'primary', icon: Icon, disabled }: {
  label: string; onPress: () => void; kind?: 'primary' | 'secondary' | 'quiet'; icon?: IconType; disabled?: boolean;
}) {
  const fg = kind === 'primary' ? '#FFFFFF' : c.indigo;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [
        st.button,
        kind === 'primary' && { backgroundColor: pressed ? c.indigoDeep : c.indigo },
        kind === 'secondary' && { backgroundColor: pressed ? '#D3D9F7' : c.indigoSoft },
        kind === 'quiet' && pressed && { opacity: 0.6 },
        disabled && { opacity: 0.45 },
      ]}
    >
      {Icon ? <Icon color={fg} size={20} /> : null}
      <Text style={[st.buttonText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

export const Card = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => (
  <View style={[st.card, style]}>{children}</View>
);

export function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      {...pressedState(on)}
      style={[st.chip, on && { backgroundColor: c.indigo, borderColor: c.indigo }]}
    >
      <Text style={[st.chipText, on && { color: '#FFFFFF' }]}>{label}</Text>
    </Pressable>
  );
}

export const ChipRow = ({ children }: { children: ReactNode }) => <View style={st.chipRow}>{children}</View>;

/** One line of chips that scrolls sideways to the screen edges. */
export const ChipScroller = ({ children }: { children: ReactNode }) => (
  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={st.scroller} contentContainerStyle={st.scrollerInner} keyboardShouldPersistTaps="handled">
    {children}
  </ScrollView>
);

export function RatingLine({ rating: r, ranking }: { rating?: Rating; ranking?: Ranking }) {
  if (ranking) {
    return (
      <View style={st.rating}>
        <Award size={16} color="#B86E00" style={{ marginTop: 3 }} />
        <Small style={{ flexShrink: 1, lineHeight: 22, color: c.ink }}>{rankingText(ranking)}</Small>
      </View>
    );
  }
  if (!r) return <Small>Not rated yet</Small>;
  return (
    <View style={st.rating}>
      <Star size={16} color="#B86E00" fill={c.marigold} style={{ marginTop: 3 }} />
      <Text style={st.ratingScore}>
        {r.score}
        <Text style={st.ratingScale}>/{r.scale}</Text>
      </Text>
      <Small style={{ flexShrink: 1, lineHeight: 22 }}>
        {r.source}
        {r.reviewCount ? `, ${r.reviewCount.toLocaleString('en-GB')} reviews` : ''}
      </Small>
    </View>
  );
}

export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[st.search, focused && { borderColor: c.indigo }]}>
      <Search color={c.muted} size={20} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={c.muted}
        accessibilityLabel={placeholder}
        autoCorrect={false}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={st.searchInput}
      />
      {value ? (
        <Pressable onPress={() => onChange('')} accessibilityRole="button" accessibilityLabel="Clear search" style={st.clear}>
          <X color={c.muted} size={20} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function Field({ label, error, hint, optional, ...input }: TextInputProps & {
  label: string; error?: string; hint?: string; optional?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={st.field}>
      <Text style={st.label}>
        {label}
        {optional ? <Text style={st.optional}> (optional)</Text> : null}
      </Text>
      <TextInput
        placeholderTextColor={c.muted}
        accessibilityLabel={label}
        {...input}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          st.input,
          input.multiline && { minHeight: 96, paddingTop: 12, textAlignVertical: 'top' },
          focused && { borderColor: c.indigo },
          !!error && { borderColor: c.red },
        ]}
      />
      {error ? <Text style={st.error} accessibilityLiveRegion="polite">{error}</Text> : hint ? <Small style={{ marginTop: 6 }}>{hint}</Small> : null}
    </View>
  );
}

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <View style={st.sheetWrap}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />
        <View style={[st.sheet, { paddingBottom: insets.bottom + 16 }]}>
          <View style={st.sheetHead}>
            <Heading>{title}</Heading>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" style={st.back}>
              <X color={c.ink} size={24} />
            </Pressable>
          </View>
          {children}
        </View>
      </View>
    </Modal>
  );
}

/** A numbered or icon-led line of advice. */
export const Point = ({ icon: Icon, children }: { icon: IconType; children: ReactNode }) => (
  <View style={{ flexDirection: 'row', gap: 12, marginBottom: 14 }}>
    <Icon color={c.indigo} size={22} />
    <Body style={{ flex: 1 }}>{children}</Body>
  </View>
);

function PickerButton({ label, text, placeholder, error, onPress }: {
  label: string; text: string; placeholder: string; error?: string; onPress: () => void;
}) {
  return (
    <View style={st.field}>
      <Text style={st.label}>{label}</Text>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${text || placeholder}`}
        style={[st.input, st.picker, !!error && { borderColor: c.red }]}
      >
        <Text numberOfLines={1} style={[st.pickerText, !text && { color: c.muted }]}>{text || placeholder}</Text>
        <ChevronDown color={c.muted} size={20} />
      </Pressable>
      {error ? <Text style={st.error}>{error}</Text> : null}
    </View>
  );
}

export type Option = { value: string; label: string; detail?: string };

export function Select({ label, value, options, placeholder, searchLabel, error, onChange }: {
  label: string; value: string | null; options: Option[]; placeholder: string; searchLabel: string; error?: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const shown = options.filter((o) => `${o.label} ${o.detail ?? ''}`.toLowerCase().includes(query.trim().toLowerCase()));
  const close = () => { setOpen(false); setQuery(''); };
  return (
    <>
      <PickerButton label={label} text={options.find((o) => o.value === value)?.label ?? ''} placeholder={placeholder} error={error} onPress={() => setOpen(true)} />
      {open ? (
        <Sheet title={label} onClose={close}>
          <SearchBox value={query} onChange={setQuery} placeholder={searchLabel} />
          <ScrollView style={{ marginTop: 8 }} keyboardShouldPersistTaps="handled">
            {shown.map((o) => (
              <Pressable
                key={o.value}
                onPress={() => { onChange(o.value); close(); }}
                accessibilityRole="button"
                {...pressedState(o.value === value)}
                style={st.option}
              >
                <View style={st.fill}>
                  <Text style={st.optionText}>{o.label}</Text>
                  {o.detail ? <Small>{o.detail}</Small> : null}
                </View>
                {o.value === value ? <Check color={c.indigo} size={20} /> : null}
              </Pressable>
            ))}
            {shown.length === 0 ? <Body style={{ paddingVertical: 20, color: c.muted }}>Nothing matches “{query}”.</Body> : null}
          </ScrollView>
        </Sheet>
      ) : null}
    </>
  );
}

export function DateField({ label, value, min, error, onChange }: {
  label: string; value: string | null; min?: string; error?: string; onChange: (v: string) => void;
}) {
  const earliest = min ?? today();
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => fromIso(value ?? earliest));
  const y = month.getFullYear();
  const m = month.getMonth();
  const lead = (new Date(y, m, 1).getDay() + 6) % 7; // weeks start on Monday
  const days = new Date(y, m + 1, 0).getDate();
  const cells = [...Array(lead).fill(0), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(0);
  const canGoBack = toIso(new Date(y, m, 1)) > earliest;

  return (
    <>
      <PickerButton
        label={label}
        text={showDate(value)}
        placeholder="Choose a date"
        error={error}
        onPress={() => { setMonth(fromIso(value ?? earliest)); setOpen(true); }}
      />
      {open ? (
        <Sheet title={label} onClose={() => setOpen(false)}>
          <View style={st.monthRow}>
            <Pressable disabled={!canGoBack} onPress={() => setMonth(new Date(y, m - 1, 1))} accessibilityRole="button" accessibilityLabel="Previous month" style={[st.back, !canGoBack && { opacity: 0.25 }]}>
              <ChevronLeft color={c.ink} size={24} />
            </Pressable>
            <Text style={st.optionText}>{months[m]} {y}</Text>
            <Pressable onPress={() => setMonth(new Date(y, m + 1, 1))} accessibilityRole="button" accessibilityLabel="Next month" style={st.back}>
              <ChevronRight color={c.ink} size={24} />
            </Pressable>
          </View>
          <View style={st.week}>
            {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => <Small key={d} style={st.weekday}>{d}</Small>)}
          </View>
          {Array.from({ length: cells.length / 7 }, (_, w) => (
            <View key={w} style={st.week}>
              {cells.slice(w * 7, w * 7 + 7).map((d, i) => {
                if (!d) return <View key={i} style={st.day} />;
                const iso = toIso(new Date(y, m, d));
                const off = iso < earliest;
                const on = iso === value;
                return (
                  <Pressable
                    key={i}
                    disabled={off}
                    onPress={() => { onChange(iso); setOpen(false); }}
                    accessibilityRole="button"
                    accessibilityLabel={showDate(iso)}
                    {...pressedState(on)}
                    style={[st.day, on && { backgroundColor: c.indigo }]}
                  >
                    <Text style={[st.dayText, off && { color: '#A9AFC9' }, on && { color: '#FFFFFF' }]}>{d}</Text>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </Sheet>
      ) : null}
    </>
  );
}

export function CheckRow({ label, on, onPress, error }: { label: string; on: boolean; onPress: () => void; error?: string }) {
  return (
    <View style={{ marginBottom: 16 }}>
      <Pressable onPress={onPress} accessibilityRole="checkbox" accessibilityState={{ checked: on }} aria-checked={on} accessibilityLabel={label} style={st.checkRow}>
        <View style={[st.box, on && { backgroundColor: c.indigo, borderColor: c.indigo }, !!error && { borderColor: c.red }]}>
          {on ? <Check color="#FFFFFF" size={18} strokeWidth={3} /> : null}
        </View>
        <Body style={st.fill}>{label}</Body>
      </Pressable>
      {error ? <Text style={st.error}>{error}</Text> : null}
    </View>
  );
}

export const Notice = ({ children, tone = 'info' }: { children: ReactNode; tone?: 'info' | 'bad' }) => (
  <View accessibilityLiveRegion="polite" style={[st.notice, tone === 'bad' && { backgroundColor: c.redSoft }]}>
    <Body style={{ fontSize: 15, lineHeight: 22 }}>{children}</Body>
  </View>
);

const st = StyleSheet.create({
  fill: { flex: 1 },
  title: { fontFamily: f.display, fontSize: 28, lineHeight: 33, letterSpacing: -0.4, color: c.ink },
  heading: { fontFamily: f.display, fontSize: 20, lineHeight: 26, color: c.ink },
  body: { fontFamily: f.body, fontSize: 16, lineHeight: 24, color: c.ink },
  small: { fontFamily: f.body, fontSize: 14, lineHeight: 20, color: c.muted },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingBottom: 6 },
  back: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  progress: { flex: 1, flexDirection: 'row', gap: 5 },
  segment: { flex: 1, height: 5, borderRadius: 3, backgroundColor: c.line },
  stepText: { fontFamily: f.medium, fontSize: 14, color: c.muted, minWidth: 60, textAlign: 'center' },
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 32 },
  footer: { paddingHorizontal: 20, paddingTop: 12, gap: 8, backgroundColor: c.surface, borderTopWidth: 1, borderTopColor: c.line },
  button: { minHeight: 52, borderRadius: 14, paddingHorizontal: 18, paddingVertical: 12, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontFamily: f.bold, fontSize: 17, textAlign: 'center', flexShrink: 1 },
  card: { backgroundColor: c.surface, borderRadius: 18, padding: 18, marginBottom: 14 },
  chip: { minHeight: 44, borderRadius: 22, borderWidth: 1.5, borderColor: c.line, backgroundColor: c.surface, paddingHorizontal: 16, justifyContent: 'center' },
  chipText: { fontFamily: f.medium, fontSize: 15, color: c.ink },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  scroller: { marginHorizontal: -20 },
  scrollerInner: { paddingHorizontal: 20, gap: 8 },
  rating: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  ratingScore: { fontFamily: f.bold, fontSize: 16, lineHeight: 22, color: c.ink },
  ratingScale: { fontFamily: f.body, fontSize: 14, color: c.muted },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52, borderRadius: 14, borderWidth: 1.5, borderColor: c.line, backgroundColor: c.surface, paddingHorizontal: 14 },
  searchInput: { flex: 1, minWidth: 0, height: 49, fontFamily: f.body, fontSize: 16, color: c.ink, ...(Platform.OS === 'web' ? { outlineStyle: 'none' as never } : {}) },
  clear: { width: 44, height: 44, marginRight: -10, alignItems: 'center', justifyContent: 'center' },
  field: { marginBottom: 18 },
  label: { fontFamily: f.bold, fontSize: 15, lineHeight: 20, color: c.ink, marginBottom: 7 },
  optional: { fontFamily: f.body, color: c.muted },
  input: { minHeight: 52, borderRadius: 14, borderWidth: 1.5, borderColor: c.line, backgroundColor: c.surface, paddingHorizontal: 14, fontFamily: f.body, fontSize: 16, color: c.ink, ...(Platform.OS === 'web' ? { outlineStyle: 'none' as never } : {}) },
  error: { fontFamily: f.medium, fontSize: 14, lineHeight: 20, color: c.red, marginTop: 6 },
  picker: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pickerText: { flex: 1, fontFamily: f.body, fontSize: 16, color: c.ink },
  sheetWrap: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', backgroundColor: 'rgba(20,26,60,0.45)' },
  sheet: { width: '100%', maxWidth: MAX_WIDTH, maxHeight: '86%', backgroundColor: c.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingTop: 10 },
  sheetHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginRight: -12, marginBottom: 6 },
  option: { minHeight: 56, flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: c.line },
  optionText: { fontFamily: f.medium, fontSize: 16, color: c.ink },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  week: { flexDirection: 'row', marginBottom: 2 },
  weekday: { flex: 1, textAlign: 'center' },
  day: { flex: 1, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  dayText: { fontFamily: f.medium, fontSize: 16, color: c.ink },
  checkRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', minHeight: 44, paddingVertical: 4 },
  box: { width: 28, height: 28, borderRadius: 8, borderWidth: 2, borderColor: '#8A92B4', backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  notice: { backgroundColor: c.marigoldSoft, borderRadius: 14, padding: 14, marginVertical: 12 },
});
