import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import StreakSheet from './StreakSheet';
import { flameColor } from '../logic/streak';
import { useGame } from '../state/GameContext';
import { C, F } from '../theme';
import { Bolt, Flame, Gem } from './Icons';
import { dayKey } from '../utils/date';

function Chip({ children, value, color, onPress, alert }: { children: React.ReactNode; value: number | string; color: string; onPress?: () => void; alert?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={[styles.chip, alert && styles.alert]}>
      {children}
      <Text style={[styles.val, { color }]}>{value}</Text>
    </Pressable>
  );
}

export default function StatsBar({ title }: { title?: string }) {
  const { state, isDoubleXp } = useGame();
  const activeToday = state.lastActive === dayKey();
  const [streakOpen, setStreakOpen] = useState(false);
  return (
    <View style={styles.bar}>
      <Text style={styles.logo}>{title ?? 'segniamo'}</Text>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        <Chip value={state.streak} color={activeToday ? flameColor(state.streak) : C.inkFaint} onPress={() => setStreakOpen(true)} alert={!activeToday && state.streak > 0}>
          <Flame size={20} muted={!activeToday} />
        </Chip>
        <Chip value={state.gems} color={C.ink}>
          <Gem size={18} />
        </Chip>
        <Chip value={isDoubleXp ? '2×' : state.xp} color={C.ink}>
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
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: C.paper,
  },
  logo: { fontFamily: F.display, fontSize: 24, color: C.ink, letterSpacing: -0.8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: C.white,
    borderWidth: 2,
    borderColor: C.ink,
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  val: { fontFamily: F.heavy, fontSize: 14 },
  alert: { borderColor: C.coral, backgroundColor: C.coralLight },
});
