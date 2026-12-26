import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { LessonResult } from './LessonScreen';
import Mascot from '../components/Mascot';
import Postcard from '../components/Postcard';
import { Button3D, PopIn, StampLabel } from '../components/ui';
import { Check, Flame } from '../components/Icons';
import { C, F } from '../theme';
import { useGame } from '../state/GameContext';
import { SIGN_BY_ID } from '../data/course';
import { WEEKDAYS_SHORT, addDays, dayKey, weekStart } from '../utils/date';
import { DAILY_GOAL_REWARD, nextMilestone } from '../logic/streak';
import { Gem } from '../components/Icons';

export default function LessonCompleteScreen({ result, onDone }: { result: LessonResult; onDone: () => void }) {
  const [step, setStep] = useState<'stats' | 'streak'>('stats');
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { state } = useGame();

  if (step === 'streak') {
    const ws = weekStart();
    const today = dayKey();
    return (
      <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 20) }]}>
        <ScrollView contentContainerStyle={styles.center} showsVerticalScrollIndicator={false}>
          <PopIn>
            <View style={styles.flameBadge}>
              <Flame size={96} />
            </View>
          </PopIn>
          <Text style={styles.bigNum}>{result.streak}</Text>
          <Text style={styles.title}>{result.streak === 1 ? 'giorno di fila!' : 'giorni di fila!'}</Text>
          {result.milestone ? (
            <PopIn delay={300} style={styles.milestone}>
              <StampLabel text={`TRAGUARDO ${result.milestone.days} GIORNI`} color={C.coral} rotate={-4} size={15} />
              <Text style={styles.milestoneTitle}>{result.milestone.title}</Text>
              <View style={styles.rewardRow}>
                <Gem size={20} />
                <Text style={styles.rewardText}>+{result.milestone.reward} francobolli</Text>
                {result.milestone.freeze ? <Text style={styles.rewardText}> · 🧊 +{result.milestone.freeze}</Text> : null}
              </View>
            </PopIn>
          ) : (
            (() => {
              const n = nextMilestone(result.streak);
              return n ? (
                <Text style={styles.nextText}>
                  Ancora {n.days - result.streak} {n.days - result.streak === 1 ? 'giorno' : 'giorni'} per “{n.title}” (+{n.reward} francobolli)
                </Text>
              ) : null;
            })()
          )}
          <View style={styles.weekCard}>
            <View style={styles.weekRow}>
              {WEEKDAYS_SHORT.map((d, i) => {
                const k = addDays(ws, i);
                const active = (state.xpByDay[k] ?? 0) > 0;
                return (
                  <View key={i} style={{ alignItems: 'center', gap: 6 }}>
                    <Text style={[styles.dayLabel, k === today && { color: C.coralText }]}>{d}</Text>
                    <View style={[styles.dayDot, active && { backgroundColor: C.coral }]}>{active && <Check size={14} />}</View>
                  </View>
                );
              })}
            </View>
            <Text style={styles.weekText}>Torna domani per allungare la serie.</Text>
          </View>
        </ScrollView>
        <Button3D title="Continua" variant="coral" onPress={onDone} />
      </View>
    );
  }

  const m = Math.floor(result.seconds / 60);
  const s = result.seconds % 60;
  const title = result.perfect ? 'Lezione perfetta!' : result.practice ? 'Ripasso fatto!' : 'Tappa completata!';
  const cards = result.newCards.map((id) => SIGN_BY_ID[id]).filter(Boolean);
  const fanned = cards.slice(0, 4);
  // cards overlap by 52px: shrink them so the whole fan fits the screen
  const fanCard = Math.min(120, (width - 88 + 52 * (fanned.length - 1)) / Math.max(1, fanned.length));

  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 20) }]}>
      <ScrollView contentContainerStyle={styles.center} showsVerticalScrollIndicator={false}>
        {cards.length > 0 ? (
          <>
            <StampLabel text={`+${cards.length} ${cards.length === 1 ? 'CARTOLINA' : 'CARTOLINE'}`} color={C.indigo} rotate={-5} size={16} />
            <View style={styles.fan}>
              {fanned.map((c, i, arr) => {
                const mid = (arr.length - 1) / 2;
                return (
                  <PopIn key={c.id} delay={i * 120} style={{ marginHorizontal: -26, zIndex: i, marginTop: Math.abs(i - mid) * 10 }}>
                    <Postcard sign={c} size="sm" tilt={(i - mid) * 8} animate={false} style={{ width: fanCard }} />
                  </PopIn>
                );
              })}
            </View>
          </>
        ) : (
          <Mascot size={150} mood="cheer" />
        )}
        <Text style={[styles.title, { marginTop: 18 }]}>{title}</Text>
        <Text style={styles.sub}>{result.perfect ? 'Nessun errore. Le tue cartoline salgono di livello.' : 'Gli errori tornano nei prossimi ripassi.'}</Text>
        <View style={styles.statsRow}>
          <StatBox label="PE" value={`+${result.xp}`} color={C.sun} delay={100} />
          <StatBox label="PRECISIONE" value={`${result.accuracy}%`} color={C.mint} delay={250} />
          <StatBox label="TEMPO" value={`${m}:${`${s}`.padStart(2, '0')}`} color={C.sky} delay={400} />
        </View>
        {result.goalReached && (
          <PopIn delay={550} style={styles.goalBox}>
            <Text style={styles.goalTitle}>🎯 Obiettivo del giorno raggiunto!</Text>
            <View style={styles.rewardRow}>
              <Gem size={18} />
              <Text style={styles.rewardText}>+{DAILY_GOAL_REWARD} francobolli</Text>
            </View>
          </PopIn>
        )}
        {result.bestCombo >= 5 && <Text style={styles.comboNote}>🔥 miglior ritmo: {result.bestCombo} di fila</Text>}
      </ScrollView>
      <Button3D title="Continua" variant="indigo" onPress={() => (result.streakExtended ? setStep('streak') : onDone())} />
    </View>
  );
}

function StatBox({ label, value, color, delay }: { label: string; value: string; color: string; delay: number }) {
  return (
    <PopIn delay={delay} style={[styles.statBox, { backgroundColor: color }]}>
      <Text style={styles.statLabel}>{label}</Text>
      <View style={styles.statInner}>
        <Text style={styles.statVal}>{value}</Text>
      </View>
    </PopIn>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: 20, backgroundColor: C.paper },
  center: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 20 },
  fan: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  title: { fontFamily: F.display, fontSize: 30, color: C.ink, textAlign: 'center', letterSpacing: -0.6 },
  sub: { fontFamily: F.bold, fontSize: 15, color: C.inkSoft, marginTop: 6, textAlign: 'center' },
  bigNum: { fontFamily: F.display, fontSize: 84, lineHeight: 92, color: C.coral, marginTop: 8 },
  flameBadge: { width: 150, height: 150, borderRadius: 75, backgroundColor: C.sunLight, borderWidth: 2.5, borderColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  statsRow: { flexDirection: 'row', gap: 10, marginTop: 26, alignSelf: 'stretch' },
  statBox: { flex: 1, borderWidth: 2.5, borderColor: C.ink, borderRadius: 16, overflow: 'hidden', boxShadow: `0px 4px 0px ${C.ink}` },
  statLabel: { color: C.ink, fontFamily: F.heavy, fontSize: 12, textAlign: 'center', paddingVertical: 4, letterSpacing: 0.3 },
  statInner: { backgroundColor: C.white, borderTopWidth: 2.5, borderColor: C.ink, paddingVertical: 12, alignItems: 'center' },
  statVal: { fontFamily: F.display, fontSize: 22, color: C.ink },
  milestone: { marginTop: 16, alignItems: 'center', backgroundColor: C.white, borderWidth: 2.5, borderColor: C.ink, borderRadius: 18, padding: 14, alignSelf: 'stretch', boxShadow: `0px 4px 0px ${C.ink}` },
  milestoneTitle: { fontFamily: F.display, fontSize: 22, color: C.ink, marginTop: 8 },
  rewardRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  rewardText: { fontFamily: F.heavy, fontSize: 15, color: C.ink },
  nextText: { fontFamily: F.hand, fontSize: 20, color: C.inkSoft, textAlign: 'center', marginTop: 10, paddingHorizontal: 10 },
  goalBox: { marginTop: 16, alignSelf: 'stretch', alignItems: 'center', backgroundColor: C.mintLight, borderWidth: 2.5, borderColor: C.ink, borderRadius: 16, padding: 12 },
  goalTitle: { fontFamily: F.display, fontSize: 17, color: C.ink, textAlign: 'center' },
  comboNote: { fontFamily: F.hand, fontSize: 22, color: C.coral, marginTop: 14 },
  weekCard: { borderWidth: 2.5, borderColor: C.ink, borderRadius: 18, padding: 16, marginTop: 24, alignSelf: 'stretch', backgroundColor: C.white },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dayLabel: { fontFamily: F.heavy, color: C.inkSoft, fontSize: 14 },
  dayDot: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: C.ink, backgroundColor: C.paper, alignItems: 'center', justifyContent: 'center' },
  weekText: { fontFamily: F.bold, color: C.inkSoft, textAlign: 'center', marginTop: 14, fontSize: 15 },
});
