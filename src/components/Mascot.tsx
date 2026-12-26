import React, { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { C } from '../theme';
import { useReducedMotion } from './ui';

export type Mood = 'happy' | 'sad' | 'wave' | 'cheer' | 'think';

const BODY = C.coral;
const LINE = C.ink;
const SW = 3;

/** One finger as an outlined capsule rotated around its base. */
function Finger({ x, len, angle, droop }: { x: number; len: number; angle: number; droop?: boolean }) {
  const base = 52;
  const tipY = base - len;
  const d = droop
    ? `M${x} ${base} L ${x} ${tipY + 10} Q ${x} ${tipY - 2} ${x + 8} ${tipY + 4}`
    : `M${x} ${base} L ${x} ${tipY}`;
  return (
    <G transform={`rotate(${angle} ${x} ${base + 10})`}>
      <Path d={d} stroke={LINE} strokeWidth={14 + SW * 2} strokeLinecap="round" fill="none" />
      <Path d={d} stroke={BODY} strokeWidth={14} strokeLinecap="round" fill="none" />
    </G>
  );
}

/**
 * "Gesto", the app mascot: a cheerful hand that talks with its fingers.
 */
export default function Mascot({ size = 120, mood = 'happy', animate = true }: { size?: number; mood?: Mood; animate?: boolean }) {
  const t = useRef(new Animated.Value(0)).current;
  const still = useReducedMotion();
  useEffect(() => {
    if (!animate || still) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(t, { toValue: 1, duration: mood === 'wave' ? 450 : 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(t, { toValue: 0, duration: mood === 'wave' ? 450 : 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [animate, still, t, mood]);

  const spread = mood === 'wave' || mood === 'cheer';
  const angles = spread ? [-16, -5, 6, 17] : [-4, -1, 2, 5];
  const lens = [30, 36, 33, 25];
  const xs = [42, 55, 68, 80];
  const think = mood === 'think';
  const sad = mood === 'sad';

  const transform =
    mood === 'wave'
      ? [{ rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['-8deg', '8deg'] }) }]
      : [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, mood === 'cheer' ? -8 : -4] }) }];

  return (
    <Animated.View style={{ transform }}>
      <Svg width={size} height={size} viewBox="0 0 120 130">
        <Ellipse cx={61} cy={124} rx={28} ry={4} fill={LINE} opacity={0.12} />
        {mood === 'cheer' && (
          <G>
            <Path d="M14 30 l4 -10 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 z" fill={C.sun} stroke={LINE} strokeWidth={2} />
            <Path d="M100 12 l3 -7 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 z" fill={C.sun} stroke={LINE} strokeWidth={2} />
          </G>
        )}
        {mood === 'wave' && (
          <G>
            <Path d="M100 30 Q 108 38 104 50" stroke={LINE} strokeWidth={3} fill="none" strokeLinecap="round" />
            <Path d="M108 24 Q 118 36 112 54" stroke={LINE} strokeWidth={3} fill="none" strokeLinecap="round" />
          </G>
        )}
        {/* fingers */}
        {xs.map((x, i) => (
          <Finger
            key={i}
            x={x}
            len={think && i > 0 ? 8 : lens[i]}
            angle={angles[i]}
            droop={sad}
          />
        ))}
        {/* thumb */}
        <G transform={`rotate(${spread ? -48 : -28} 34 78)`}>
          <Path d="M34 82 L 34 56" stroke={LINE} strokeWidth={14 + SW * 2} strokeLinecap="round" />
          <Path d="M34 82 L 34 56" stroke={BODY} strokeWidth={14} strokeLinecap="round" />
        </G>
        {/* palm / body */}
        <Rect x={32} y={44} width={58} height={62} rx={24} fill={BODY} stroke={LINE} strokeWidth={SW} />
        {/* cuff */}
        <Rect x={40} y={100} width={42} height={18} rx={7} fill={C.indigo} stroke={LINE} strokeWidth={SW} />
        <Path d="M46 109 L 76 109" stroke={C.indigoLight} strokeWidth={3} strokeLinecap="round" />
        {/* face */}
        <Ellipse cx={50} cy={70} rx={8} ry={9} fill={C.white} stroke={LINE} strokeWidth={2} />
        <Ellipse cx={72} cy={70} rx={8} ry={9} fill={C.white} stroke={LINE} strokeWidth={2} />
        <Circle cx={think ? 52 : 51} cy={think ? 66 : 71} r={4} fill={LINE} />
        <Circle cx={think ? 74 : 73} cy={think ? 66 : 71} r={4} fill={LINE} />
        <Circle cx={52.5} cy={think ? 64.5 : 69.5} r={1.4} fill={C.white} />
        <Circle cx={74.5} cy={think ? 64.5 : 69.5} r={1.4} fill={C.white} />
        {sad && (
          <G>
            <Path d="M42 58 L 56 61" stroke={LINE} strokeWidth={2.5} strokeLinecap="round" />
            <Path d="M80 58 L 66 61" stroke={LINE} strokeWidth={2.5} strokeLinecap="round" />
          </G>
        )}
        <Circle cx={42} cy={84} r={4.5} fill={C.pink} opacity={0.7} />
        <Circle cx={80} cy={84} r={4.5} fill={C.pink} opacity={0.7} />
        {sad ? (
          <Path d="M54 90 Q 61 84 68 90" stroke={LINE} strokeWidth={2.5} strokeLinecap="round" fill="none" />
        ) : mood === 'cheer' ? (
          <Path d="M52 84 Q 61 98 70 84 Z" fill={LINE} />
        ) : think ? (
          <Path d="M56 88 L 66 87" stroke={LINE} strokeWidth={2.5} strokeLinecap="round" />
        ) : (
          <Path d="M53 85 Q 61 93 69 85" stroke={LINE} strokeWidth={2.5} strokeLinecap="round" fill="none" />
        )}
      </Svg>
    </Animated.View>
  );
}
