import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useGame } from '../state/GameContext';
import { C, F, onColor } from '../theme';
import StatsBar from '../components/StatsBar';
import { PostStamp } from '../components/ui';
import { addDays, weekStart } from '../utils/date';
import type { GameState } from '../state/types';

// Simulated leaderboard: competitors earn XP at a steady, seeded pace during the week.
const NAMES = ['Giulia', 'Marco', 'Sofia', 'Luca', 'Chiara', 'Matteo', 'Aurora', 'Pietro', 'Martina', 'Tommaso', 'Elisa', 'Riccardo', 'Noemi', 'Edoardo'];
const COLORS = [C.indigo, C.plum, C.orange, C.coral, C.mint, C.pink, C.sun, C.sky];

/** Leagues are means of transport: the further you go, the faster you travel. */
const LEAGUES = [
  { name: 'Bicicletta', emoji: '🚲', color: C.mintLight },
  { name: 'Vespa', emoji: '🛵', color: C.sunLight },
  { name: 'Treno', emoji: '🚆', color: C.skyLight },
  { name: 'Traghetto', emoji: '⛴️', color: C.indigoLight },
  { name: 'Mongolfiera', emoji: '🎈', color: C.coralLight },
  { name: 'Aereo', emoji: '✈️', color: C.skyLight },
  { name: 'Razzo', emoji: '🚀', color: '#F1E2FB' },
];

function seeded(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

export function weeklyXp(s: GameState) {
  const ws = weekStart();
  let total = 0;
  for (let i = 0; i < 7; i++) total += s.xpByDay[addDays(ws, i)] ?? 0;
  return total;
}

/** League tier grows with total XP to give a sense of progression. */
export function leagueOf(s: GameState) {
  const idx = Math.min(LEAGUES.length - 1, Math.floor(s.xp / 300));
  return LEAGUES[idx];
}

export default function LeagueScreen() {
  const { state } = useGame();
  const ws = weekStart();
  const myXp = weeklyXp(state);
  const league = leagueOf(state);

  const rows = useMemo(() => {
    const rnd = seeded(ws + league.name);
    const now = new Date();
    const elapsed = Math.min(1, (now.getTime() - new Date(ws + 'T00:00:00').getTime()) / (7 * 86400000));
    const others = NAMES.map((n, i) => {
      const pace = 20 + rnd() * 220;
      return { name: n, xp: Math.round(pace * elapsed * (0.7 + rnd() * 0.6)), color: COLORS[i % COLORS.length], me: false };
    });
    const all = [...others, { name: state.name || 'Tu', xp: myXp, color: C.coral, me: true }];
    return all.sort((a, b) => b.xp - a.xp);
  }, [ws, league.name, myXp, state.name]);

  const daysLeft = 7 - ((new Date().getDay() + 6) % 7);

  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <StatsBar title="Classifica" />
      <ScrollView contentContainerStyle={{ paddingBottom: 40, paddingHorizontal: 16 }}>
        <View style={[styles.header, { backgroundColor: league.color }]}>
          <PostStamp size={70} color={C.white} rotate={-6}>
            <Text style={{ fontSize: 32 }}>{league.emoji}</Text>
          </PostStamp>
          <View style={{ flex: 1 }}>
            <Text style={styles.kicker}>VIAGGIATORI IN</Text>
            <Text style={styles.title}>{league.name}</Text>
            <Text style={styles.sub}>Ogni 300 PE sali di mezzo · viaggiatori simulati · si riparte tra {daysLeft} {daysLeft === 1 ? 'giorno' : 'giorni'}</Text>
          </View>
        </View>
        <View style={styles.list}>
          {rows.map((r, i) => {
            const rank = i + 1;
            return (
              <View key={r.name + i}>
                {rank === 8 && <ZoneLabel text="si sale ▲" color={C.mintText} />}
                {rank === rows.length - 4 && <ZoneLabel text="si scende ▼" color={C.coralText} />}
                <View style={[styles.row, r.me && styles.meRow]}>
                  <Text style={[styles.rank, rank <= 3 && { color: C.coralText }]}>{rank}</Text>
                  <View style={[styles.avatar, { backgroundColor: r.color }]}>
                    <Text style={[styles.avatarText, { color: onColor(r.color) }]}>{r.name[0]?.toUpperCase()}</Text>
                  </View>
                  <Text style={styles.name} numberOfLines={1}>
                    {r.name}
                    {r.me ? ' (tu)' : ''}
                  </Text>
                  <Text style={styles.xp}>{r.xp} PE</Text>
                </View>
              </View>
            );
          })}
        </View>
        <Text style={styles.note}>Classifica simulata offline: fai lezioni per salire!</Text>
      </ScrollView>
    </View>
  );
}

function ZoneLabel({ text, color }: { text: string; color: string }) {
  return (
    <View style={styles.zone}>
      <View style={[styles.zoneLine, { borderColor: color }]} />
      <Text style={[styles.zoneText, { color }]}>{text}</Text>
      <View style={[styles.zoneLine, { borderColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    borderWidth: 2.5,
    borderColor: C.ink,
    borderRadius: 20,
    boxShadow: `0px 4px 0px ${C.ink}`,
    marginBottom: 16,
  },
  kicker: { fontFamily: F.heavy, fontSize: 12, color: C.inkSoft, letterSpacing: 1.2 },
  title: { fontFamily: F.display, fontSize: 28, color: C.ink, letterSpacing: -0.5 },
  sub: { fontFamily: F.bold, fontSize: 13, color: C.ink, marginTop: 2 },
  list: { backgroundColor: C.white, borderWidth: 2.5, borderColor: C.ink, borderRadius: 20, paddingVertical: 6, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, gap: 12 },
  meRow: { backgroundColor: C.coralLight },
  rank: { width: 24, fontFamily: F.display, fontSize: 17, color: C.inkSoft, textAlign: 'center' },
  avatar: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: C.ink },
  avatarText: { color: C.white, fontFamily: F.display, fontSize: 19 },
  name: { flex: 1, fontFamily: F.heavy, fontSize: 16, color: C.ink },
  xp: { fontFamily: F.bold, fontSize: 14, color: C.inkSoft },
  zone: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 4 },
  zoneLine: { flex: 1, borderTopWidth: 2, borderStyle: 'dashed' },
  zoneText: { fontFamily: F.hand, fontSize: 18 },
  note: { fontFamily: F.hand, fontSize: 19, color: C.inkSoft, textAlign: 'center', marginTop: 16 },
});
