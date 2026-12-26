import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useGame } from '../state/GameContext';
import { C, F, SKIN_TONES } from '../theme';
import { ACHIEVEMENTS } from '../data/achievements';
import { Bolt, Flame } from '../components/Icons';
import { Button3D, PostStamp } from '../components/ui';
import { Sheet } from '../components/Sheet';
import { HandSvg } from '../components/Hand';
import StatsBar from '../components/StatsBar';
import { WEEKDAYS_SHORT, addDays, weekStart } from '../utils/date';
import { leagueOf } from './LeagueScreen';
import Mascot from '../components/Mascot';
import { askPermission, remindersSupported } from '../logic/reminders';

const GOALS = [10, 20, 30, 50];

export default function ProfileScreen() {
  const { state, dispatch } = useGame();
  const [confirmReset, setConfirmReset] = useState(false);
  const [name, setName] = useState(state.name);
  const league = leagueOf(state);

  const ws = weekStart();
  const week = WEEKDAYS_SHORT.map((d, i) => ({ d, xp: state.xpByDay[addDays(ws, i)] ?? 0 }));
  const maxXp = Math.max(state.dailyGoal, ...week.map((w) => w.xp));
  const saveName = () => {
    const n = name.trim();
    if (!n) setName(state.name); // never leave the field empty
    else if (n !== state.name) dispatch({ type: 'settings', patch: { name: n } });
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <StatsBar title="Il tuo diario" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {/* passport */}
        <View style={styles.passport}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{(state.name || '?')[0].toUpperCase()}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.passKicker}>PASSAPORTO LIS</Text>
            <Text style={[styles.name, { color: C.white }]}>{state.name}</Text>
            <Text style={[styles.sub, { color: C.indigoLight }]}>
              {state.learned.length} cartoline · in {league.name} {league.emoji}
            </Text>
          </View>
        </View>

        <View style={styles.grid}>
          <Stat icon={<Flame size={24} />} value={state.streak} label={state.streak === 1 ? 'giorno di fila' : 'giorni di fila'} />
          <Stat icon={<Bolt size={24} />} value={state.xp} label="PE totali" />
          <Stat icon={<Text style={{ fontSize: 20 }}>🏅</Text>} value={state.longestStreak} label="serie record" />
          <Stat icon={<Text style={{ fontSize: 20 }}>⏱️</Text>} value={state.lightningBest} label="record lampo" />
        </View>

        <Text style={styles.section}>Questa settimana</Text>
        <View style={styles.chart}>
          {week.map((w, i) => (
            <View key={i} style={styles.barCol}>
              <Text style={styles.barVal}>{w.xp || ''}</Text>
              <View style={styles.barTrack}>
                <View style={[styles.bar, { height: `${(w.xp / maxXp) * 100}%`, backgroundColor: w.xp >= state.dailyGoal ? C.coral : C.sun }]} />
              </View>
              <Text style={styles.barLabel}>{w.d}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.section}>Timbri sul passaporto</Text>
        <View style={styles.stamps}>
          {ACHIEVEMENTS.map((a, i) => {
            const p = a.progress(state);
            const done = p.value >= p.goal;
            return (
              <View key={a.id} style={styles.achCell}>
                <View style={{ opacity: done ? 1 : 0.35 }}>
                  <PostStamp size={64} color={done ? a.color : C.paperDark} rotate={(i % 3) * 4 - 4}>
                    <Text style={{ fontSize: 26 }}>{a.emoji}</Text>
                  </PostStamp>
                </View>
                <Text style={styles.achTitle} numberOfLines={2}>
                  {a.title}
                </Text>
                <Text style={styles.achDesc} numberOfLines={3}>
                  {done ? a.description : `${Math.min(p.value, p.goal)}/${p.goal} · ${a.description}`}
                </Text>
              </View>
            );
          })}
        </View>

        <Text style={styles.section}>Impostazioni</Text>
        <View style={styles.settings}>
          <Text style={styles.label}>Nome</Text>
          <TextInput value={name} onChangeText={setName} onEndEditing={saveName} onBlur={saveName} accessibilityLabel="Nome" style={styles.input} maxLength={20} />

          <Text style={[styles.label, { marginTop: 16 }]}>Colore delle mani nei disegni</Text>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
            {SKIN_TONES.map((t, i) => (
              <Pressable
                key={i}
                onPress={() => dispatch({ type: 'settings', patch: { skinTone: i } })}
                accessibilityRole="button"
                accessibilityLabel={`Tonalità ${i + 1}`}
                aria-selected={state.skinTone === i}
                style={[styles.tone, state.skinTone === i && styles.toneActive]}
              >
                <View style={[styles.toneDot, { backgroundColor: t.fill }]} />
              </Pressable>
            ))}
            <View style={{ marginLeft: 'auto' }}>
              <HandSvg hand="open" size={44} />
            </View>
          </View>

          <Text style={[styles.label, { marginTop: 16 }]}>Obiettivo giornaliero</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
            {GOALS.map((g) => (
              <Pressable
                key={g}
                onPress={() => dispatch({ type: 'settings', patch: { dailyGoal: g } })}
                hitSlop={6}
                accessibilityRole="button"
                aria-selected={state.dailyGoal === g}
                style={[styles.goal, state.dailyGoal === g && styles.goalActive]}
              >
                <Text style={[styles.goalText, state.dailyGoal === g && { color: C.white }]}>{g} PE</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.switchRow}>
            <Text style={styles.label}>Vibrazione</Text>
            <Switch
              value={state.haptics}
              onValueChange={(v) => dispatch({ type: 'settings', patch: { haptics: v } })}
              trackColor={{ true: C.mint, false: C.paperDark }}
            />
          </View>
          {remindersSupported && (
            <>
              <View style={styles.switchRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Promemoria giornaliero</Text>
                  <Text style={styles.hint}>Una notifica se non hai ancora fatto pratica.</Text>
                </View>
                <Switch
                  value={!!state.reminders?.enabled}
                  onValueChange={async (v) => {
                    if (v && !(await askPermission())) return;
                    dispatch({ type: 'settings', patch: { reminders: { enabled: v, hour: state.reminders?.hour ?? 19 } } });
                  }}
                  trackColor={{ true: C.mint, false: C.paperDark }}
                />
              </View>
              {state.reminders?.enabled && (
                <View style={{ flexDirection: 'row', gap: 6, marginTop: 8 }}>
                  {[8, 13, 18, 19, 21].map((h) => (
                    <Pressable
                      key={h}
                      onPress={() => dispatch({ type: 'settings', patch: { reminders: { enabled: true, hour: h } } })}
                      hitSlop={6}
                      accessibilityRole="button"
                      aria-selected={state.reminders.hour === h}
                      style={[styles.goal, state.reminders.hour === h && styles.goalActive]}
                    >
                      <Text style={[styles.goalText, state.reminders.hour === h && { color: C.white }]}>{h}:00</Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </>
          )}
          <Button3D title="Ricomincia da capo" variant="white" textStyle={{ color: C.coralText }} style={{ marginTop: 8 }} onPress={() => setConfirmReset(true)} />
        </View>

        <View style={styles.about}>
          <Mascot size={64} animate={false} mood="think" />
          <Text style={styles.aboutText}>
            Le descrizioni dei segni sono un punto di partenza: la LIS ha varianti regionali. Confrontati sempre con insegnanti e con la comunità sorda.
          </Text>
        </View>
      </ScrollView>

      <Sheet visible={confirmReset} onClose={() => setConfirmReset(false)}>
        <Text style={[styles.name, { textAlign: 'center' }]}>Vuoi davvero ricominciare?</Text>
        <Text style={[styles.sub, { textAlign: 'center', marginVertical: 10 }]}>
          Perderai PE, serie, francobolli e tutte le cartoline. Non si può annullare.
        </Text>
        <Button3D
          title="Sì, cancella tutto"
          variant="coral"
          onPress={() => {
            setConfirmReset(false);
            dispatch({ type: 'reset' });
          }}
        />
        <Button3D title="Annulla" variant="ghost" style={{ marginTop: 8 }} onPress={() => setConfirmReset(false)} />
      </Sheet>
    </View>
  );
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: number | string; label: string }) {
  return (
    <View style={styles.stat}>
      {icon}
      <View style={{ flex: 1 }}>
        <Text style={styles.statVal} numberOfLines={1}>
          {value}
        </Text>
        <Text style={styles.statLabel}>{label}</Text>
      </View>
    </View>
  );
}

const card = {
  backgroundColor: C.white,
  borderWidth: 2.5,
  borderColor: C.ink,
  borderRadius: 18,
} as const;

const styles = StyleSheet.create({
  passport: { ...card, backgroundColor: C.indigo, flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, boxShadow: `0px 4px 0px ${C.ink}` },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: C.sun, borderWidth: 2.5, borderColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: C.ink, fontFamily: F.display, fontSize: 34 },
  passKicker: { fontFamily: F.heavy, fontSize: 12, color: C.indigoLight, letterSpacing: 1.4 },
  name: { fontFamily: F.display, fontSize: 26, color: C.ink },
  sub: { fontFamily: F.bold, fontSize: 14, color: C.inkSoft },
  section: { fontFamily: F.display, fontSize: 20, color: C.ink, marginTop: 24, marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 },
  stat: { ...card, width: '48%', flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  statVal: { fontFamily: F.display, fontSize: 20, color: C.ink },
  statLabel: { fontFamily: F.hand, fontSize: 16, color: C.inkSoft },
  chart: { ...card, flexDirection: 'row', justifyContent: 'space-between', height: 160, padding: 12 },
  barCol: { flex: 1, alignItems: 'center' },
  barVal: { fontFamily: F.heavy, fontSize: 12, color: C.inkSoft, height: 16 },
  barTrack: { flex: 1, width: 20, justifyContent: 'flex-end', backgroundColor: C.paper, borderRadius: 6, borderWidth: 2, borderColor: C.ink, overflow: 'hidden' },
  bar: { width: '100%' },
  barLabel: { fontFamily: F.heavy, fontSize: 13, color: C.ink, marginTop: 4 },
  stamps: { ...card, flexDirection: 'row', flexWrap: 'wrap', padding: 10, rowGap: 14 },
  achCell: { width: '33.33%', alignItems: 'center', paddingHorizontal: 4 },
  achTitle: { fontFamily: F.heavy, fontSize: 12, color: C.ink, marginTop: 6, textAlign: 'center' },
  achDesc: { fontFamily: F.regular, fontSize: 12, color: C.inkSoft, textAlign: 'center' },
  settings: { ...card, padding: 14 },
  label: { fontFamily: F.heavy, fontSize: 15, color: C.ink },
  input: { marginTop: 6, borderWidth: 2, borderColor: C.ink, borderRadius: 12, padding: 10, fontFamily: F.bold, fontSize: 16, color: C.ink, backgroundColor: C.paper },
  tone: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: C.inkFaint, alignItems: 'center', justifyContent: 'center' },
  toneActive: { borderColor: C.ink, borderWidth: 3, backgroundColor: C.sunLight },
  toneDot: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: C.ink },
  goal: { flex: 1, borderWidth: 2, borderColor: C.ink, borderRadius: 12, paddingVertical: 8, alignItems: 'center', backgroundColor: C.white },
  goalActive: { backgroundColor: C.indigo },
  goalText: { fontFamily: F.heavy, fontSize: 14, color: C.ink },
  hint: { fontFamily: F.regular, fontSize: 12, color: C.inkSoft },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16 },
  about: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 24 },
  aboutText: { flex: 1, fontFamily: F.regular, fontSize: 13, color: C.inkSoft, lineHeight: 18 },
});
