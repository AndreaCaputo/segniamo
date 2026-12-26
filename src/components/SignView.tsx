import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle, G, Path, Polygon, Rect, Text as SvgText } from 'react-native-svg';
import { HANDS } from '../data/hands';
import { Loc, Move, Sign } from '../data/course';
import { HandGlyph } from './Hand';
import { C, SKIN_TONES } from '../theme';
import { useSkinTone } from '../state/GameContext';
import { useReducedMotion } from './ui';

export const LOC_POINTS: Record<Loc, { x: number; y: number }> = {
  neutro: { x: 100, y: 140 },
  fronte: { x: 100, y: 38 },
  tempia: { x: 136, y: 46 },
  occhi: { x: 100, y: 58 },
  naso: { x: 100, y: 70 },
  bocca: { x: 100, y: 86 },
  mento: { x: 100, y: 100 },
  guancia: { x: 124, y: 76 },
  orecchio: { x: 140, y: 64 },
  collo: { x: 100, y: 116 },
  petto: { x: 100, y: 134 },
  spalla: { x: 140, y: 126 },
  lato: { x: 148, y: 128 },
  avanti: { x: 100, y: 146 },
};

const ARROW = C.coral;

function Head({ x, y, a }: { x: number; y: number; a: number }) {
  const r = 8;
  const p1 = { x: x + r * Math.cos(a), y: y + r * Math.sin(a) };
  const p2 = { x: x + r * Math.cos(a + 2.5), y: y + r * Math.sin(a + 2.5) };
  const p3 = { x: x + r * Math.cos(a - 2.5), y: y + r * Math.sin(a - 2.5) };
  return <Polygon points={`${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y}`} fill={ARROW} />;
}

function MovementMark({ move, x, y }: { move: Move; x: number; y: number }) {
  const s = { stroke: ARROW, strokeWidth: 4, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (move) {
    case 'avanti':
      return (
        <G>
          <Path d={`M${x + 30} ${y - 2} Q ${x + 54} ${y + 2} ${x + 66} ${y + 22}`} {...s} />
          <Head x={x + 66} y={y + 22} a={1.0} />
        </G>
      );
    case 'su':
      return (
        <G>
          <Path d={`M${x + 34} ${y + 24} L ${x + 34} ${y - 14}`} {...s} />
          <Head x={x + 34} y={y - 16} a={-Math.PI / 2} />
        </G>
      );
    case 'giu':
      return (
        <G>
          <Path d={`M${x + 34} ${y - 14} L ${x + 34} ${y + 24}`} {...s} />
          <Head x={x + 34} y={y + 26} a={Math.PI / 2} />
        </G>
      );
    case 'lato':
      return (
        <G>
          <Path d={`M${x - 30} ${y - 26} L ${x + 30} ${y - 26}`} {...s} />
          <Head x={x + 32} y={y - 26} a={0} />
        </G>
      );
    case 'oscilla':
      return (
        <G>
          <Path d={`M${x - 26} ${y - 22} Q ${x} ${y - 38} ${x + 26} ${y - 22}`} {...s} />
          <Head x={x + 27} y={y - 21} a={0.6} />
          <Head x={x - 27} y={y - 21} a={Math.PI - 0.6} />
        </G>
      );
    case 'cerchio':
      return (
        <G>
          <Path d={`M${x + 40} ${y} A 14 14 0 1 1 ${x + 30} ${y - 12}`} {...s} />
          <Head x={x + 31} y={y - 13} a={-0.3} />
        </G>
      );
    case 'tocco':
      return (
        <G>
          <Path d={`M${x - 14} ${y - 10} L ${x - 22} ${y - 18}`} {...s} />
          <Path d={`M${x} ${y - 14} L ${x} ${y - 24}`} {...s} />
          <Path d={`M${x + 14} ${y - 10} L ${x + 22} ${y - 18}`} {...s} />
          <SvgText x={x + 36} y={y - 14} fontSize={12} fontWeight="bold" fill={ARROW}>×2</SvgText>
        </G>
      );
    case 'apri':
    case 'chiudi':
      return (
        <G>
          {[-0.8, 0, 0.8].map((a, i) => {
            const x1 = x + Math.sin(a) * 26;
            const y1 = y - 20 - Math.cos(a) * 8;
            const x2 = x + Math.sin(a) * 40;
            const y2 = y - 20 - Math.cos(a) * 22;
            return <Path key={i} d={`M${x1} ${y1} L ${x2} ${y2}`} {...s} />;
          })}
        </G>
      );
    case 'arco':
      return (
        <G>
          <Path d={`M${x + 20} ${y + 4} Q ${x + 50} ${y - 10} ${x + 54} ${y - 40}`} {...s} />
          <Head x={x + 54} y={y - 42} a={-1.5} />
        </G>
      );
    case 'j':
      return (
        <G>
          <Path d={`M${x + 40} ${y - 30} L ${x + 40} ${y + 6} Q ${x + 40} ${y + 22} ${x + 24} ${y + 20}`} {...s} />
          <Head x={x + 22} y={y + 20} a={Math.PI} />
        </G>
      );
    case 'z':
      return (
        <G>
          <Path d={`M${x + 22} ${y - 30} L ${x + 52} ${y - 30} L ${x + 22} ${y} L ${x + 52} ${y}`} {...s} />
          <Head x={x + 54} y={y} a={0} />
        </G>
      );
    default:
      return null;
  }
}

function Body() {
  const tone = SKIN_TONES[useSkinTone()] ?? SKIN_TONES[0];
  return (
    <G>
      <Path d="M22 202 Q 24 134 100 130 Q 176 134 178 202 Z" fill={C.indigoLight} stroke={C.ink} strokeWidth={2.5} />
      <Path d="M70 138 L 100 160 L 130 138" fill="none" stroke={C.indigo} strokeWidth={3} strokeLinecap="round" opacity={0.5} />
      <Rect x={88} y={100} width={24} height={32} rx={8} fill={tone.fill} stroke={C.ink} strokeWidth={2.5} />
      <Circle cx={100} cy={66} r={38} fill={tone.fill} stroke={C.ink} strokeWidth={2.5} />
      <Path d="M62 62 Q 60 24 100 24 Q 140 24 138 62 Q 130 40 104 42 Q 90 34 76 44 Q 66 50 62 62 Z" fill={C.ink} />
      <Circle cx={86} cy={66} r={4} fill={C.ink} />
      <Circle cx={114} cy={66} r={4} fill={C.ink} />
      <Circle cx={78} cy={78} r={5} fill={C.coral} opacity={0.25} />
      <Circle cx={122} cy={78} r={5} fill={C.coral} opacity={0.25} />
      <Path d="M89 84 Q 100 92 111 84" stroke={C.ink} strokeWidth={3} fill="none" strokeLinecap="round" />
    </G>
  );
}

/**
 * Animated sign illustration.
 * - Letters are drawn as a large single hand.
 * - Words are drawn on a signer silhouette with location + movement arrows.
 */
export default function SignView({ sign, size = 200, animate = true }: { sign: Sign; size?: number; animate?: boolean }) {
  const wiggle = useRef(new Animated.Value(0)).current;
  const still = useReducedMotion(); // the drawn arrows still show the movement

  useEffect(() => {
    if (!animate || still || sign.movement === 'fermo') return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(wiggle, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(wiggle, { toValue: 0, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [animate, still, sign.movement, wiggle]);

  const shape = HANDS[sign.hand] ?? HANDS.open;
  const shape2 = HANDS[sign.hand2 ?? sign.hand] ?? shape;
  const isLetter = sign.category === 'Alfabeto' || (sign.category === 'Numeri' && sign.location === 'neutro');

  const m = sign.movement;
  const amount = 6;
  const translate =
    m === 'su' || m === 'giu' || m === 'tocco'
      ? { translateY: wiggle.interpolate({ inputRange: [0, 1], outputRange: [0, m === 'su' ? -amount : amount] }) }
      : m === 'lato' || m === 'oscilla' || m === 'avanti' || m === 'arco'
        ? { translateX: wiggle.interpolate({ inputRange: [0, 1], outputRange: [0, amount] }) }
        : m === 'cerchio' || m === 'j' || m === 'z'
          ? { rotate: wiggle.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '8deg'] }) }
          : null;

  if (isLetter) {
    return (
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View style={translate ? { transform: [translate as any] } : undefined}>
          <Svg width={size} height={size} viewBox="-35 -12 190 180">
            <HandGlyph shape={shape} />
            <MovementMark move={sign.movement} x={60} y={40} />
          </Svg>
        </Animated.View>
      </View>
    );
  }

  const p = LOC_POINTS[sign.location];
  const scale = 0.5;
  const handAt = (x: number, mirrored: boolean) =>
    mirrored
      ? `translate(${x + 30} ${p.y - 8}) scale(${-scale} ${scale})`
      : `translate(${x - 30} ${p.y - 8}) scale(${scale})`;

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 200 200" style={{ position: 'absolute' }}>
        <Body />
        <Circle cx={p.x} cy={p.y} r={8} fill={C.sun} stroke={C.ink} strokeWidth={1.5} opacity={0.9} />
      </Svg>
      <Animated.View style={[{ position: 'absolute', width: size, height: size }, translate ? { transform: [translate as any] } : null]}>
        <Svg width={size} height={size} viewBox="0 0 200 200">
          {sign.twoHands ? (
            <>
              <G transform={handAt(p.x - 24, true)}>
                <HandGlyph shape={shape2} />
              </G>
              <G transform={handAt(p.x + 24, false)}>
                <HandGlyph shape={shape} />
              </G>
            </>
          ) : (
            <G transform={handAt(p.x + 6, false)}>
              <HandGlyph shape={shape} />
            </G>
          )}
        </Svg>
      </Animated.View>
      {/* above the hand, so it never hides the movement */}
      <Svg width={size} height={size} viewBox="0 0 200 200" style={{ position: 'absolute' }} pointerEvents="none">
        <MovementMark move={sign.movement} x={sign.twoHands ? p.x + 20 : p.x} y={p.y} />
      </Svg>
    </View>
  );
}
