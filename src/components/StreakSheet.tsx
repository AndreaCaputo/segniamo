import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Sheet } from './Sheet';
import { Flame, Gem } from './Icons';
import { Button3D, PostStamp } from './ui';
import { useGame } from '../state/GameContext';
import { C, F } from '../theme';
import { dayKey } from '../utils/date';
import { MILESTONES, activeToday, flameColor, nextMilestone, streakMessage } from '../logic/streak';
import { askPermission, remindersSupported } from '../logic/reminders';
import { FREEZE_COST, MAX_FREEZES } from '../state/types';

const MONTHS = ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'];
const WD = ['L', 'M', 'M', 'G', 'V', 'S', 'D'];

function MonthCalendar() {
  const { state } = useGame();
  const [offset, setOffset] = useState(0);
  const base = new Date();
  const first = new Date(base.getFullYear(), base.getMonth() + offset, 1);
  const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7;
  const today = dayKey();
  const cells: (number | null)[] = [...Array(lead).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  const active = Object.keys(state.xpByDay).filter((k) => state.xpByDay[k] > 0);
  const frozen = state.frozenDays ?? [];
  const count = active.filter((k) => k.startsWith(dayKey(first).slice(0, 7))).length;

  return (
    <View style={styles.cal}>
      <View style={styles.calHead}>
        <Pressable onPress={() => setOffset((o) => o - 1)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Mese precedente" style={styles.navBtn}>
          <Text style={styles.nav}>‹</Text>
        </Pressable>
        <View style={{ alignItems: 'center' }}>
          <Text style={styles.month}>
            {MONTHS[first.getMonth()]} {first.getFullYear()}
          </Text>
          <Text style={styles.monthSub}>{count} {count === 1 ? 'giorno' : 'giorni'} di pratica</Text>
        </View>
        <Pressable onPress={() => setOffset((o) => Math.min(0, o + 1))} disabled={offset === 0} hitSlop={10} accessibilityRole="button" accessibilityLabel="Mese successivo" style={[styles.navBtn, offset === 0 && { opacity: 0.3 }]}>
          <Text style={styles.nav}>›</Text>
        </Pressable>
      </View>
      <View style={styles.row}>
        {WD.map((d, i) => (
          <Text key={i} style={styles.wd}>
            {d}
          </Text>
        ))}
      </View>
      <View style={styles.grid}>
        {cells.map((n, i) => {
          if (!n) return <View key={i} style={styles.cell} />;
          const k = dayKey(new Date(first.getFullYear(), first.getMonth(), n));
          const on = active.includes(k);
          const ice = frozen.includes(k);
          const isToday = k === today;
          return (
            <View key={i} style={styles.cell}>
              <View style={[styles.day, on && styles.dayOn, ice && styles.dayIce, isToday && !on && styles.dayToday]}>
                {on ? <Flame size={16} /> : ice ? <Text style={{ fontSize: 12 }}>🧊</Text> : <Text style={[styles.dayNum, k > today && { color: C.inkFaint }]}>{n}</Text>}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

export default function StreakSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { state, dispatch, haptic } = useGame();
  const today = activeToday(state);
  const next = nextMilestone(state.streak);
  const prev = [...MILESTONES].reverse().find((m) => m.days <= state.streak);
  const from = prev?.days ?? 0;
  const progress = next ? (state.streak - from) / (next.days - from) : 1;

  return (
    <Sheet visible={visible} onClose={onClose}>
      <ScrollView style={{ flexGrow: 0, flexShrink: 1 }} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={[styles.flameBox, { backgroundColor: today ? C.sunLight : C.paperDark }]}>
            <Flame size={64} muted={!today} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.big, { color: today ? flameColor(state.streak) : C.inkSoft }]}>{state.streak}</Text>
            <Text style={styles.bigLabel}>{state.streak === 1 ? 'giorno di fila' : 'giorni di fila'}</Text>
          </View>
        </View>
        <View style={[styles.status, { backgroundColor: today ? C.mintLight : C.coralLight }]}>
          <Text style={styles.statusText}>{streakMessage(state)}</Text>
        </View>

        {next && (
          <View style={styles.card}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <PostStamp size={48} color={C.sunLight} rotate={-6}>
                <Text style={{ fontSize: 18 }}>🏆</Text>
              </PostStamp>
              <View style={{ flex: 1 }}>
                <Text style={styles.kicker}>PROSSIMO TRAGUARDO · {next.days} GIORNI</Text>
                <Text style={styles.cardTitle}>{next.title}</Text>
                <Text style={styles.cardSub}>
                  +{next.reward} francobolli{next.freeze ? ` · +${next.freeze} ${next.freeze === 1 ? 'protezione' : 'protezioni'}` : ''}
                </Text>
              </View>
            </View>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${Math.max(4, progress * 100)}%` }]} />
            </View>
            <Text style={styles.trackText}>
              ancora {next.days - state.streak} {next.days - state.streak === 1 ? 'giorno' : 'giorni'}
            </Text>
          </View>
        )}

        <MonthCalendar />

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statVal}>{state.longestStreak}</Text>
            <Text style={styles.statLabel}>serie record</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statVal}>
              🧊 {state.streakFreezes}/{MAX_FREEZES}
            </Text>
            <Text style={styles.statLabel}>protezioni</Text>
          </View>
        </View>
        <Text style={styles.help}>Se salti un giorno, una protezione salva la serie in automatico.</Text>
        {state.streakFreezes < MAX_FREEZES && (
          <Button3D
            variant="white"
            height={44}
            disabled={state.gems < FREEZE_COST}
            style={{ marginTop: 8 }}
            onPress={() => {
              haptic('success');
              dispatch({ type: 'buyFreeze' });
            }}
          >
            <Text style={styles.buy}>Compra protezione ·</Text>
            <Gem size={16} />
            <Text style={styles.buy}>{FREEZE_COST}</Text>
          </Button3D>
        )}

        {remindersSupported && !state.reminders?.enabled && (
          <Button3D
            title="🔔 Ricordamelo ogni sera"
            variant="indigo"
            style={{ marginTop: 10 }}
            onPress={async () => {
              const ok = await askPermission();
              if (ok) dispatch({ type: 'settings', patch: { reminders: { enabled: true, hour: state.reminders?.hour ?? 19 } } });
            }}
          />
        )}
        <Button3D title="Chiudi" variant="ghost" style={{ marginTop: 6 }} onPress={onClose} />
      </ScrollView>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  hero: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  flameBox: { width: 96, height: 96, borderRadius: 48, borderWidth: 2.5, borderColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  big: { fontFamily: F.display, fontSize: 56, lineHeight: 62 },
  bigLabel: { fontFamily: F.hand, fontSize: 24, color: C.ink },
  status: { borderWidth: 2, borderColor: C.ink, borderRadius: 14, padding: 10, marginTop: 14 },
  statusText: { fontFamily: F.bold, fontSize: 14, color: C.ink, lineHeight: 20 },
  card: { backgroundColor: C.white, borderWidth: 2.5, borderColor: C.ink, borderRadius: 18, padding: 14, marginTop: 14, boxShadow: `0px 3px 0px ${C.ink}` },
  kicker: { fontFamily: F.heavy, fontSize: 12, color: C.coralText, letterSpacing: 1 },
  cardTitle: { fontFamily: F.display, fontSize: 18, color: C.ink },
  cardSub: { fontFamily: F.bold, fontSize: 13, color: C.inkSoft },
  track: { height: 14, borderRadius: 7, borderWidth: 2, borderColor: C.ink, backgroundColor: C.paper, overflow: 'hidden', marginTop: 12 },
  fill: { height: '100%', backgroundColor: C.coral },
  trackText: { fontFamily: F.hand, fontSize: 18, color: C.inkSoft, textAlign: 'right', marginTop: 2 },
  cal: { backgroundColor: C.white, borderWidth: 2.5, borderColor: C.ink, borderRadius: 18, padding: 12, marginTop: 14 },
  calHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  navBtn: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  nav: { fontFamily: F.heavy, fontSize: 20, color: C.ink, lineHeight: 22 },
  month: { fontFamily: F.display, fontSize: 17, color: C.ink },
  monthSub: { fontFamily: F.hand, fontSize: 16, color: C.inkSoft },
  row: { flexDirection: 'row' },
  wd: { flex: 1, textAlign: 'center', fontFamily: F.heavy, fontSize: 12, color: C.inkSoft, marginBottom: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  day: { width: '82%', height: '82%', borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  dayOn: { backgroundColor: C.sunLight, borderWidth: 2, borderColor: C.ink },
  dayIce: { backgroundColor: C.skyLight, borderWidth: 2, borderColor: C.ink },
  dayToday: { borderWidth: 2, borderColor: C.coral, borderStyle: 'dashed' },
  dayNum: { fontFamily: F.bold, fontSize: 13, color: C.ink },
  statsRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  stat: { flex: 1, backgroundColor: C.white, borderWidth: 2, borderColor: C.ink, borderRadius: 14, padding: 10, alignItems: 'center' },
  statVal: { fontFamily: F.display, fontSize: 20, color: C.ink },
  statLabel: { fontFamily: F.hand, fontSize: 17, color: C.inkSoft },
  help: { fontFamily: F.regular, fontSize: 13, color: C.inkSoft, marginTop: 10, textAlign: 'center' },
  buy: { fontFamily: F.display, fontSize: 15, color: C.ink },
});
