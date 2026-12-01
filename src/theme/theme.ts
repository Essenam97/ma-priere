import { Platform, useColorScheme } from 'react-native';

import { useAppState } from '../state/store';

// J'ai vérifié les contrastes texte/fond : au moins 4,5:1 pour le texte courant (WCAG AA).
const light = {
  background: '#F7F5F0',
  surface: '#FFFFFF',
  text: '#2B2A28',
  muted: '#5F5B54',
  primary: '#3D6657',
  onPrimary: '#FFFFFF',
  primarySoft: '#E2ECE7',
  border: '#DDD8CE',
  danger: '#A2392F',
};

const dark: typeof light = {
  background: '#141715',
  surface: '#1D221F',
  text: '#ECEAE4',
  muted: '#AEB2AB',
  primary: '#93C4B1',
  onPrimary: '#11201A',
  primarySoft: '#26342E',
  border: '#323A35',
  danger: '#EE9A90',
};

export type Colors = typeof light;

export const verseFontFamily = Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' });

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };

export const TEXT_SCALES = [
  { value: 0.9, label: 'Petit' },
  { value: 1, label: 'Normal' },
  { value: 1.15, label: 'Grand' },
  { value: 1.3, label: 'Très grand' },
];

export function useTheme() {
  const scheme = useColorScheme();
  const textScale = useAppState((state) => state.textScale);
  const colors = scheme === 'dark' ? dark : light;
  return { colors, dark: scheme === 'dark', textScale, scaled: (size: number) => Math.round(size * textScale) };
}
