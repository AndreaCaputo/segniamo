import React, { useRef, useState } from 'react';
import { Animated, Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Svg, { Circle, Defs, Line, Path, Pattern, Rect } from 'react-native-svg';
import type { Sign } from '../data/course';
import { LOC_LABEL, MOVE_LABEL } from '../data/labels';
import { C, CATEGORY_STYLE, F } from '../theme';
import SignView from './SignView';
import { MasteryStamps, PostStamp } from './ui';
import { HANDS } from '../data/hands';

type Size = 'sm' | 'md' | 'lg';

const DIMS: Record<Size, { art: number; word: number; pad: number; stamp: number }> = {
  sm: { art: 92, word: 28, pad: 8, stamp: 30 },
  md: { art: 128, word: 30, pad: 10, stamp: 36 },
  lg: { art: 230, word: 46, pad: 14, stamp: 50 },
};

/** Wavy postmark lines with a round cancellation mark. */
function Postmark({ color }: { color: string }) {
  return (
    <Svg width={90} height={46} style={{ position: 'absolute', top: 4, right: 18 }} pointerEvents="none">
      <Circle cx={66} cy={23} r={17} fill="none" stroke={color} strokeWidth={1.6} opacity={0.55} />
      <Circle cx={66} cy={23} r={12} fill="none" stroke={color} strokeWidth={1} opacity={0.45} />
      {[12, 20, 28].map((y) => (
        <Path key={y} d={`M0 ${y} q 8 -5 16 0 t 16 0 t 16 0`} stroke={color} strokeWidth={1.6} fill="none" opacity={0.55} />
      ))}
    </Svg>
  );
}

function ArtBackground({ color, light, id }: { color: string; light: string; id: string }) {
  return (
    <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <Pattern id={id} width={14} height={14} patternUnits="userSpaceOnUse">
          <Circle cx={3} cy={3} r={1.6} fill={color} opacity={0.22} />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill={light} />
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

export function handLabel(sign: Sign) {
  if (sign.category === 'Alfabeto') return `Lettera ${sign.word}`;
  const k = sign.hand;
  if (HANDS[k] && k.length === 1) return `Come la lettera ${k}`;
  const names: Record<string, string> = {
    open: 'Mano aperta', flat: 'Mano piatta', point: 'Indice teso', pointSide: 'Indice teso',
    pointDown: 'Indice in giù', two: 'Indice e medio', three: 'Tre dita', four: 'Quattro dita',
    fist: 'Pugno', thumbUp: 'Pollice su', bunch: 'Mano a borsa', claw: 'Artiglio',
    flatSide: 'Mano piatta di lato', flatDown: 'Mano piatta in giù', thumbIndex: 'Pollice e indice',
  };
  return names[k] ?? k;
}

/**
 * Postcard of a sign: front with the illustration, back with the explanation.
 * Tap to flip when `flippable`.
 */
export default function Postcard({
  sign,
  size = 'md',
  mastery,
  flippable = false,
  hideWord = false,
  animate = true,
  tilt = 0,
  onPress,
  style,
}: {
  sign: Sign;
  size?: Size;
  mastery?: number;
  flippable?: boolean;
  hideWord?: boolean;
  animate?: boolean;
  tilt?: number;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const d = DIMS[size];
  const cat = CATEGORY_STYLE[sign.category];
  const [back, setBack] = useState(false);
  const flip = useRef(new Animated.Value(1)).current;

  const doFlip = () => {
    Animated.timing(flip, { toValue: 0, duration: 140, useNativeDriver: true }).start(() => {
      setBack((b) => !b);
      Animated.timing(flip, { toValue: 1, duration: 160, useNativeDriver: true }).start();
    });
  };

  const press = onPress ?? (flippable ? doFlip : undefined);

  return (
    <Pressable onPress={press} disabled={!press} style={style}>
      <Animated.View style={[styles.card, { padding: d.pad, transform: [{ rotate: `${tilt}deg` }, { scaleX: flip }] }]}>
        {!back ? (
          <>
            <View style={styles.headRow}>
              {/* the colour stays in the dot: as text most category colours are unreadable on white */}
              <View style={styles.catRow}>
                <View style={[styles.catDot, { backgroundColor: cat.color }]} />
                {size !== 'sm' && (
                  <Text style={styles.cat} numberOfLines={1}>
                    {sign.category.toUpperCase()}
                  </Text>
                )}
              </View>
              <PostStamp size={d.stamp} color={cat.light} rotate={5}>
                <Text style={{ fontSize: d.stamp * 0.42 }}>{cat.emoji}</Text>
              </PostStamp>
            </View>
            {size !== 'sm' && <Postmark color={C.ink} />}
            <View style={[styles.art, { height: d.art + 12 }]}>
              <ArtBackground color={cat.color} light={cat.light} id={`pat_${sign.id}_${size}`} />
              <SignView sign={sign} size={d.art} animate={animate} />
            </View>
            <View style={[styles.footRow, size === 'sm' && styles.footStack]}>
              {!hideWord ? (
                <Text style={[styles.word, { fontSize: size === 'sm' && sign.word.length > 8 ? 23 : d.word }]} numberOfLines={1} adjustsFontSizeToFit>
                  {sign.word}
                </Text>
              ) : (
                <Text style={[styles.word, { fontSize: d.word, color: C.inkFaint }]}>? ? ?</Text>
              )}
              {mastery !== undefined && <MasteryStamps level={mastery} size={size === 'lg' ? 14 : 10} color={cat.color} />}
            </View>
            {flippable && size !== 'sm' && <Text style={styles.flipHint}>tocca per girare ↻</Text>}
          </>
        ) : (
          <View style={{ minHeight: d.art + 70 }}>
            <View style={styles.backRow}>
              <View style={{ flex: 1.3, paddingRight: 10 }}>
                <Text style={[styles.backWord, { fontSize: d.word * 0.8 }]}>{sign.word}</Text>
                <Text style={[styles.backText, size === 'lg' && { fontSize: 16, lineHeight: 23 }]}>{sign.description}</Text>
                {sign.tip && <Text style={[styles.backTip, size === 'lg' && { fontSize: 15 }]}>💡 {sign.tip}</Text>}
              </View>
              <View style={styles.divider} />
              <View style={{ flex: 1, paddingLeft: 10 }}>
                <View style={{ alignItems: 'flex-end', marginBottom: 8 }}>
                  <PostStamp size={d.stamp} color={cat.light}>
                    <Text style={{ fontSize: d.stamp * 0.42 }}>{cat.emoji}</Text>
                  </PostStamp>
                </View>
                <Field label="Forma" value={handLabel(sign)} />
                <Field label="Luogo" value={LOC_LABEL[sign.location]} />
                <Field label="Movimento" value={MOVE_LABEL[sign.movement]} />
                <Field label="Mani" value={sign.twoHands ? 'Due' : 'Una'} />
              </View>
            </View>
            {flippable && <Text style={styles.flipHint}>tocca per girare ↻</Text>}
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ marginBottom: 6 }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Text style={styles.fieldValue}>{value}</Text>
      <Svg height={2} width="100%">
        <Line x1={0} y1={1} x2={400} y2={1} stroke={C.line} strokeWidth={2} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: C.white,
    borderWidth: 2.5,
    borderColor: C.ink,
    borderRadius: 16,
    boxShadow: `0px 5px 0px ${C.ink}`,
  },
  headRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6, gap: 6 },
  catRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  cat: { fontFamily: F.display, fontSize: 12, color: C.ink, letterSpacing: 1.2, flexShrink: 1 },
  catDot: { width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: C.ink },
  art: {
    borderRadius: 12,
    borderWidth: 2,
    borderColor: C.ink,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4, gap: 6 },
  // small cards: stamps go under the word, side by side they would cut it
  footStack: { flexDirection: 'column', alignItems: 'flex-start', gap: 0 },
  word: { fontFamily: F.hand, color: C.ink, flexShrink: 1, paddingRight: 8 },
  flipHint: { fontFamily: F.bold, fontSize: 12, color: C.inkSoft, textAlign: 'center', marginTop: 2 },
  backRow: { flexDirection: 'row', flex: 1 },
  backWord: { fontFamily: F.hand, color: C.coral, marginBottom: 4 },
  backText: { fontFamily: F.regular, fontSize: 13, color: C.ink, lineHeight: 18 },
  backTip: { fontFamily: F.bold, fontSize: 12, color: C.indigo, marginTop: 8, lineHeight: 17 },
  divider: { width: 2, backgroundColor: C.line, borderRadius: 1 },
  fieldLabel: { fontFamily: F.heavy, fontSize: 12, color: C.inkSoft, letterSpacing: 0.8, textTransform: 'uppercase' },
  fieldValue: { fontFamily: F.hand, fontSize: 18, color: C.ink, lineHeight: 20 },
});
