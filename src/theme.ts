// "Cartolina" visual identity: warm paper, deep ink outlines, hard offset shadows,
// postcards and stamps. Every sign you learn is a postcard you collect.
import type { Category } from './data/course';

export const C = {
  paper: '#FFF6E9',
  paperDark: '#F4E7D2',
  card: '#FFFFFF',
  ink: '#2B2250',
  inkSoft: '#625B80',
  inkFaint: '#B9B2CC',
  line: '#E9DCC6',

  coral: '#F04C42',
  coralDark: '#D63F35',
  /** coral / mint dark enough for small text (WCAG 4.5:1 on paper and light tints) */
  coralText: '#B83229',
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
  mintText: '#117A61',
  sky: '#4FB3FF',
  skyLight: '#DDF0FF',
  pink: '#FF8FB1',
  orange: '#FF8A3D',
  plum: '#A35BD6',

  white: '#FFFFFF',
};

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** White or ink, whichever reads better on `bg` (white only if it reaches 3:1, enough for bold labels and icons). */
export function onColor(bg: string) {
  return 1.05 / (luminance(bg) + 0.05) >= 3 ? C.white : C.ink;
}

export const SKIN_TONES = [
  { fill: '#F9D3B4', shade: '#EDB78F' },
  { fill: '#E9B58C', shade: '#D39A6C' },
  { fill: '#C68A5E', shade: '#A9714A' },
  { fill: '#8D5A3B', shade: '#74462C' },
];

/** Widest column on tablets. */
export const MAX_WIDTH = 560;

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
