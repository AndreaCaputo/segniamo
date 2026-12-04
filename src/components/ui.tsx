import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleProp, Text, TextStyle, View, ViewStyle } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { C, F } from '../theme';

type Variant = 'coral' | 'indigo' | 'mint' | 'sun' | 'white' | 'ghost' | 'green' | 'blue' | 'red' | 'orange' | 'yellow' | 'purple';

const VARIANTS: Record<string, { bg: string; text: string }> = {
  coral: { bg: C.coral, text: C.white },
  red: { bg: C.coral, text: C.white },
  indigo: { bg: C.indigo, text: C.white },
  blue: { bg: C.indigo, text: C.white },
  purple: { bg: C.plum, text: C.white },
  mint: { bg: C.mint, text: C.white },
  green: { bg: C.mint, text: C.white },
  sun: { bg: C.sun, text: C.ink },
  yellow: { bg: C.sun, text: C.ink },
  orange: { bg: C.orange, text: C.white },
  white: { bg: C.white, text: C.ink },
};

/** Pill button with ink outline and a hard shadow that disappears when pressed. */
export function Button3D({
  title,
  onPress,
  variant = 'coral',
  disabled,
  style,
  textStyle,
  children,
  height = 52,
}: {
  title?: string;
  onPress?: () => void;
  variant?: Variant;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  children?: React.ReactNode;
  height?: number;
}) {
  if (variant === 'ghost') {
    return (
      <Pressable onPress={disabled ? undefined : onPress} style={[{ height: 40, alignItems: 'center', justifyContent: 'center' }, style]}>
        {({ pressed }) => (
          <Text style={[{ fontFamily: F.heavy, fontSize: 15, color: C.inkSoft, opacity: pressed ? 0.6 : 1, textDecorationLine: 'underline' }, textStyle]}>
            {title}
          </Text>
        )}
      </Pressable>
    );
  }
  const v = disabled ? { bg: C.paperDark, text: C.inkFaint } : VARIANTS[variant];
  return (
    <Pressable onPress={disabled ? undefined : onPress} style={[{ height: height + 5 }, style]} accessibilityRole="button">
      {({ pressed }) => {
        const down = pressed && !disabled;
        return (
          <View
            style={{
              height,
              marginTop: down ? 4 : 0,
              borderRadius: height / 2,
              borderWidth: 2.5,
              borderColor: disabled ? C.inkFaint : C.ink,
              backgroundColor: v.bg,
              boxShadow: down || disabled ? 'none' : `0px 4px 0px ${C.ink}`,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 18,
              flexDirection: 'row',
              gap: 6,
            }}
          >
            {children ?? (
              <Text style={[{ color: v.text, fontFamily: F.display, fontSize: 17, letterSpacing: 0.2 }, textStyle]}>{title}</Text>
            )}
          </View>
        );
      }}
    </Pressable>
  );
}

/** Selectable card used by multiple-choice exercises. */
export function ChoiceCard({
  selected,
  state,
  onPress,
  children,
  style,
}: {
  selected?: boolean;
  state?: 'correct' | 'wrong' | 'disabled' | null;
  onPress?: () => void;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  let bg: string = C.white;
  let line: string = C.ink;
  if (selected) bg = C.indigoLight;
  if (state === 'correct') bg = C.mintLight;
  if (state === 'wrong') bg = C.coralLight;
  if (state === 'disabled') line = C.inkFaint;
  const sel = selected || state === 'correct' || state === 'wrong';
  return (
    <Pressable onPress={state === 'disabled' ? undefined : onPress} style={style}>
      {({ pressed }) => (
        <View
          style={{
            flex: 1,
            borderWidth: sel ? 3 : 2.5,
            borderColor: state === 'correct' ? C.mintDark : state === 'wrong' ? C.coralDark : selected ? C.indigo : line,
            backgroundColor: bg,
            borderRadius: 18,
            marginTop: pressed || sel ? 3 : 0,
            boxShadow: pressed || sel || state === 'disabled' ? 'none' : `0px 3px 0px ${C.ink}`,
            alignItems: 'center',
            justifyContent: 'center',
            padding: 8,
            opacity: state === 'disabled' ? 0.45 : 1,
          }}
        >
          {children}
        </View>
      )}
    </Pressable>
  );
}

export function ProgressBar({ progress, color = C.coral, height = 18 }: { progress: number; color?: string; height?: number }) {
  const anim = useRef(new Animated.Value(progress)).current;
  useEffect(() => {
    Animated.spring(anim, { toValue: progress, useNativeDriver: false, friction: 8 }).start();
  }, [progress, anim]);
  const width = anim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'], extrapolate: 'clamp' });
  return (
    <View
      style={{
        height,
        borderRadius: height / 2,
        backgroundColor: C.white,
        borderWidth: 2.5,
        borderColor: C.ink,
        overflow: 'hidden',
        flex: 1,
      }}
    >
      <Animated.View style={{ height: '100%', width, backgroundColor: color, borderRightWidth: progress > 0 && progress < 1 ? 2.5 : 0, borderColor: C.ink }} />
    </View>
  );
}

export function H1({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[{ fontFamily: F.display, fontSize: 28, color: C.ink, letterSpacing: -0.5 }, style]}>{children}</Text>;
}

export function Body({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[{ fontFamily: F.regular, fontSize: 16, color: C.inkSoft, lineHeight: 22 }, style]}>{children}</Text>;
}

/** Speech bubble with a little tail pointing left (towards the mascot). */
export function Bubble({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ flexShrink: 1, paddingLeft: 8 }, style]}>
      <View style={{ position: 'absolute', left: 1, top: 22, width: 16, height: 16, backgroundColor: C.white, borderLeftWidth: 2.5, borderBottomWidth: 2.5, borderColor: C.ink, transform: [{ rotate: '45deg' }], zIndex: 2 }} />
      <View style={{ borderWidth: 2.5, borderColor: C.ink, borderRadius: 18, padding: 12, backgroundColor: C.white }}>{children}</View>
    </View>
  );
}

/** Rubber-stamp label ("ESATTO!", "NUOVO"…). */
export function StampLabel({ text, color = C.coral, rotate = -6, size = 14 }: { text: string; color?: string; rotate?: number; size?: number }) {
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        borderWidth: 2.5,
        borderColor: color,
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 3,
        transform: [{ rotate: `${rotate}deg` }],
      }}
    >
      <Text style={{ fontFamily: F.display, fontSize: size, color, letterSpacing: 1.5 }}>{text}</Text>
    </View>
  );
}

/** Mastery shown as five small postage stamps. */
export function MasteryStamps({ level, size = 12, color = C.coral }: { level: number; size?: number; color?: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 3 }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Svg key={i} width={size} height={size} viewBox="0 0 12 12">
          <Rect x={1} y={1} width={10} height={10} rx={1.5} fill={i < level ? color : C.white} stroke={C.ink} strokeWidth={1.4} strokeDasharray="1.6 1.2" />
          {i < level && <Circle cx={6} cy={6} r={2} fill={C.white} />}
        </Svg>
      ))}
    </View>
  );
}

/** Scalloped postage-stamp frame for an emoji or icon. */
export function PostStamp({ children, size = 48, color = C.sun, rotate = 6 }: { children: React.ReactNode; size?: number; color?: string; rotate?: number }) {
  const n = 7;
  const holes: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const p = 4 + ((size - 8) * i) / (n - 1);
    holes.push(<Circle key={`t${i}`} cx={p} cy={2} r={2.2} fill={C.paper} />);
    holes.push(<Circle key={`b${i}`} cx={p} cy={size - 2} r={2.2} fill={C.paper} />);
    holes.push(<Circle key={`l${i}`} cx={2} cy={p} r={2.2} fill={C.paper} />);
    holes.push(<Circle key={`r${i}`} cx={size - 2} cy={p} r={2.2} fill={C.paper} />);
  }
  return (
    <View style={{ width: size, height: size, transform: [{ rotate: `${rotate}deg` }] }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Rect x={1} y={1} width={size - 2} height={size - 2} fill={C.white} stroke={C.ink} strokeWidth={1.5} />
        {holes}
        <Rect x={6} y={6} width={size - 12} height={size - 12} fill={color} stroke={C.ink} strokeWidth={1.5} />
        <Path d={`M8 ${size - 10} Q ${size / 2} ${size - 16} ${size - 8} ${size - 10}`} stroke={C.white} strokeWidth={1.2} opacity={0.6} fill="none" />
      </Svg>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>{children}</View>
    </View>
  );
}

/** Bouncing animation wrapper. */
export function Bounce({ children, active = true }: { children: React.ReactNode; active?: boolean }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!active) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: -6, duration: 600, useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: 600, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [active, v]);
  return <Animated.View style={{ transform: [{ translateY: v }] }}>{children}</Animated.View>;
}

/** Fade + scale in on mount. */
export function PopIn({ children, delay = 0, style }: { children: React.ReactNode; delay?: number; style?: StyleProp<ViewStyle> }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(v, { toValue: 1, delay, useNativeDriver: true, friction: 6 }).start();
  }, [v, delay]);
  return (
    <Animated.View style={[style, { opacity: v, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }]}>
      {children}
    </Animated.View>
  );
}

/** Re-renders every second and formats milliseconds as m:ss. */
export function useCountdown(ms: number) {
  const [, setT] = useState(0);
  useEffect(() => {
    const i = setInterval(() => setT((x) => x + 1), 1000);
    return () => clearInterval(i);
  }, []);
  const total = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${`${s}`.padStart(2, '0')}`;
}
