import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import StreakSheet from './StreakSheet';
import { useGame } from '../state/GameContext';
import { C, F } from '../theme';
import { Bolt, Flame, Gem } from './Icons';
import { dayKey } from '../utils/date';

/** Keeps the chips short: 12400 -> 12k */
const short = (n: number) => (n >= 10000 ? `${Math.floor(n / 1000)}k` : n);

function Chip({ children, value, label, color, onPress, alert }: { children: React.ReactNode; value: number | string; label: string; color: string; onPress?: () => void; alert?: boolean }) {
  const narrow = useWindowDimensions().width < 375;
  return (
    <Pressable onPress={onPress} disabled={!onPress} hitSlop={8} accessibilityRole={onPress ? 'button' : undefined} accessibilityLabel={label} style={[styles.chip, narrow && { paddingHorizontal: 5, gap: 2 }, alert && styles.alert]}>
      {children}
      <Text style={[styles.val, { color }]}>{value}</Text>
    </Pressable>
  );
}

export default function StatsBar({ title }: { title?: string }) {
  const { state, isDoubleXp } = useGame();
  const activeToday = state.lastActive === dayKey();
  const narrow = useWindowDimensions().width < 375;
  const [streakOpen, setStreakOpen] = useState(false);
  return (
    <View style={[styles.bar, narrow && { paddingHorizontal: 12, gap: 6 }]}>
      <Text style={[styles.logo, narrow && { fontSize: 18 }]} numberOfLines={1}>
        {title ?? 'segniamo'}
      </Text>
      <View style={{ flexDirection: 'row', gap: narrow ? 4 : 6 }}>
        <Chip value={state.streak} label={`Serie: ${state.streak}. Apri il calendario`} color={activeToday ? C.ink : C.inkSoft} onPress={() => setStreakOpen(true)} alert={!activeToday && state.streak > 0}>
          <Flame size={20} muted={!activeToday} />
        </Chip>
        <Chip value={short(state.gems)} label={`${state.gems} francobolli`} color={C.ink}>
          <Gem size={18} />
        </Chip>
        <Chip value={isDoubleXp ? '2×' : short(state.xp)} label={isDoubleXp ? 'PE doppi attivi' : `${state.xp} PE`} color={C.ink}>
          <Bolt size={18} color={isDoubleXp ? C.plum : C.sun} />
        </Chip>
      </View>
      <StreakSheet visible={streakOpen} onClose={() => setStreakOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: C.paper,
  },
  logo: { fontFamily: F.display, fontSize: 24, color: C.ink, letterSpacing: -0.8, flexShrink: 1 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: C.white,
    borderWidth: 2,
    borderColor: C.ink,
    borderRadius: 20,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  val: { fontFamily: F.heavy, fontSize: 14 },
  alert: { borderColor: C.coral, backgroundColor: C.coralLight },
});
