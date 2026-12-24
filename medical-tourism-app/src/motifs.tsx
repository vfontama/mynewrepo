import { useId } from 'react';
import Svg, { Circle, Defs, G, Path, Pattern, Rect } from 'react-native-svg';
import type { CountryCode } from './data';

const useKey = () => `m${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

/** Tie-dye rings, after Nigerian adire cloth. */
export function Adire({ color = '#FFFFFF', opacity = 0.2 }: { color?: string; opacity?: number }) {
  const id = useKey();
  return (
    <Svg width="100%" height="100%">
      <Defs>
        <Pattern id={id} width="88" height="88" patternUnits="userSpaceOnUse">
          <G fill="none" stroke={color} strokeWidth={3} strokeLinecap="round">
            <Circle cx={44} cy={44} r={36} strokeDasharray="0.1 9.42" />
            <Circle cx={44} cy={44} r={26} strokeDasharray="0.1 8.17" />
            <Circle cx={44} cy={44} r={16} strokeDasharray="0.1 7.18" />
            <Circle cx={44} cy={44} r={6} strokeWidth={2} />
          </G>
          <G fill={color}>
            <Circle cx={0} cy={0} r={3} />
            <Circle cx={88} cy={0} r={3} />
            <Circle cx={0} cy={88} r={3} />
            <Circle cx={88} cy={88} r={3} />
          </G>
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} opacity={opacity} />
    </Svg>
  );
}

export const countryTint: Record<CountryCode, { bg: string; fg: string }> = {
  IN: { bg: '#C2410C', fg: '#FFD9A0' },
  TR: { bg: '#0F6E84', fg: '#A9ECF2' },
  CN: { bg: '#A61E38', fg: '#FFC9B8' },
  ZA: { bg: '#0B6B45', fg: '#FFD65C' },
};

const tile: Record<CountryCode, (fg: string) => React.ReactNode> = {
  // Jali screen arches
  IN: (fg) => (
    <G fill="none" stroke={fg} strokeWidth={2.5}>
      <Path d="M6 48V26C6 14 17 12 24 3c7 9 18 11 18 23v22" />
      <Path d="M15 48V30c0-7 5-9 9-14 4 5 9 7 9 14v18" />
    </G>
  ),
  // Iznik tulips
  TR: (fg) => (
    <G fill="none" stroke={fg} strokeWidth={2.5} strokeLinejoin="round">
      <Path d="M24 34C12 32 11 18 13 8c5 2 8 6 11 11 3-5 6-9 11-11 2 10 1 24-11 26z" />
      <Path d="M24 34v14M24 44c-7 0-11-3-13-8M24 44c7 0 11-3 13-8" />
    </G>
  ),
  // Lattice window
  CN: (fg) => (
    <G fill="none" stroke={fg} strokeWidth={2.5}>
      <Path d="M0 0h48v48H0z M12 12h24v24H12z M24 0v12 M24 36v12 M0 24h12 M36 24h12" />
      <Rect x={20} y={20} width={8} height={8} />
    </G>
  ),
  // Ndebele steps
  ZA: (fg) => (
    <G fill="none" stroke={fg} strokeWidth={2.5}>
      <Path d="M0 44h8V32h8V20h8V8h0h0v12h8v12h8v12h8" />
      <Path d="M18 44V36h12v8" />
    </G>
  ),
};

export function CountryMotif({ code, opacity = 0.55 }: { code: CountryCode; opacity?: number }) {
  const id = useKey();
  return (
    <Svg width="100%" height="100%">
      <Defs>
        <Pattern id={id} width="48" height="48" patternUnits="userSpaceOnUse">
          {tile[code](countryTint[code].fg)}
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} opacity={opacity} />
    </Svg>
  );
}
