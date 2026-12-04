// "Cartolina" visual identity: warm paper, deep ink outlines, hard offset shadows,
// postcards and stamps. Every sign you learn is a postcard you collect.
import type { ViewStyle } from 'react-native';
import type { Category } from './data/course';

export const C = {
  paper: '#FFF6E9',
  paperDark: '#F4E7D2',
  card: '#FFFFFF',
  ink: '#2B2250',
  inkSoft: '#6B6489',
  inkFaint: '#B9B2CC',
  line: '#E9DCC6',

  coral: '#FF5A4E',
  coralDark: '#D63F35',
  coralLight: '#FFE1DC',
  indigo: '#5B4BE0',
  indigoDark: '#4133B8',
  indigoLight: '#E6E2FF',
  sun: '#FFC23D',
  sunDark: '#E3A31B',
  sunLight: '#FFF0C7',
  mint: '#22C19A',
  mintDark: '#15997A',
  mintLight: '#D6F7EC',
  sky: '#4FB3FF',
  skyLight: '#DDF0FF',
  pink: '#FF8FB1',
  orange: '#FF8A3D',
  plum: '#A35BD6',

  white: '#FFFFFF',
  // legacy aliases used by a few components
  text: '#2B2250',
  grayText: '#6B6489',
  gray: '#E9DCC6',
  grayDark: '#B9B2CC',
  red: '#FF5A4E',
  blue: '#5B4BE0',
  yellow: '#FFC23D',
  yellowDark: '#E3A31B',
  green: '#22C19A',
  teal: '#22C19A',
  purple: '#A35BD6',
};

export const SKIN_TONES = [
  { fill: '#F9D3B4', shade: '#EDB78F' },
  { fill: '#E9B58C', shade: '#D39A6C' },
  { fill: '#C68A5E', shade: '#A9714A' },
  { fill: '#8D5A3B', shade: '#74462C' },
];

export const F = {
  regular: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
  heavy: 'Nunito_800ExtraBold',
  black: 'Nunito_900Black',
  display: 'BricolageGrotesque_800ExtraBold',
  displayMed: 'BricolageGrotesque_700Bold',
  hand: 'Caveat_700Bold',
};

export const CATEGORY_STYLE: Record<Category, { color: string; light: string; emoji: string }> = {
  Alfabeto: { color: C.indigo, light: C.indigoLight, emoji: '✋' },
  Saluti: { color: C.coral, light: C.coralLight, emoji: '👋' },
  Numeri: { color: C.sun, light: C.sunLight, emoji: '🔢' },
  Persone: { color: C.sky, light: C.skyLight, emoji: '🧑' },
  Emozioni: { color: C.pink, light: '#FFE4EE', emoji: '💗' },
  Domande: { color: C.mint, light: C.mintLight, emoji: '❓' },
  Cibo: { color: C.orange, light: '#FFE6D4', emoji: '🍝' },
  'Casa e luoghi': { color: C.plum, light: '#F1E2FB', emoji: '🏠' },
};

export const UNIT_COLORS: { main: string; light: string }[] = [
  { main: C.indigo, light: C.indigoLight },
  { main: C.coral, light: C.coralLight },
  { main: C.mint, light: C.mintLight },
  { main: C.sun, light: C.sunLight },
  { main: C.sky, light: C.skyLight },
  { main: C.pink, light: '#FFE4EE' },
  { main: C.plum, light: '#F1E2FB' },
  { main: C.orange, light: '#FFE6D4' },
  { main: C.indigo, light: C.indigoLight },
];

/** Sticker look: ink outline + hard offset shadow. */
export function sticker(offset = 4, radius = 18): ViewStyle {
  return {
    borderWidth: 2.5,
    borderColor: C.ink,
    borderRadius: radius,
    boxShadow: `0px ${offset}px 0px ${C.ink}`,
  };
}
