import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useGame } from '../state/GameContext';
import { C, F } from '../theme';
import StatsBar from '../components/StatsBar';
import { Bolt, Gem } from '../components/Icons';
import { Button3D, PostStamp, useCountdown } from '../components/ui';
import { currentDaily, questsFor } from '../logic/quests';
import { dueSigns } from '../logic/srs';
import { hoursToMidnight } from '../utils/date';
import { DOUBLE_XP_COST, FREEZE_COST, MAX_FREEZES } from '../state/types';
import Mascot from '../components/Mascot';

export default function ChallengesScreen({ onLightning, onPractice }: { onLightning: () => void; onPractice: () => void }) {
  const { state, dispatch, haptic, isDoubleXp } = useGame();
  const daily = currentDaily(state);
  const quests = questsFor(state);
  const due = dueSigns(state).length;
  const boostLeft = useCountdown(Math.max(0, state.doubleXpUntil - Date.now()));

  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <StatsBar title="Sfide" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {/* daily quests */}
        <View style={styles.sectionHead}>
          <Text style={styles.section}>Missioni di oggi</Text>
          <Text style={styles.sectionNote}>scadono tra {hoursToMidnight()} h</Text>
        </View>
        <View style={styles.card}>
          {quests.map((q, i) => {
            const v = Math.min(q.goal, q.value(daily));
            const done = v >= q.goal;
            const claimed = daily.claimed.includes(q.id);
            return (
              <View key={q.id} style={[styles.quest, i > 0 && styles.questBorder]}>
                <PostStamp size={44} color={done ? C.mintLight : C.sunLight} rotate={i % 2 ? 5 : -5}>
                  <Text style={{ fontSize: 18 }}>{q.emoji}</Text>
                </PostStamp>
                <View style={{ flex: 1 }}>
                  <Text style={styles.questTitle}>{q.title}</Text>
                  <View style={styles.qRow}>
                    <View style={styles.qTrack}>
                      <View style={[styles.qFill, { width: `${(v / q.goal) * 100}%`, backgroundColor: done ? C.mint : C.sun }]} />
                    </View>
                    <Text style={styles.qNum}>
                      {v}/{q.goal}
                    </Text>
                  </View>
                </View>
                {claimed ? (
                  <Text style={styles.claimed}>✓</Text>
                ) : (
                  <Button3D
                    variant={done ? 'mint' : 'white'}
                    height={38}
                    disabled={!done}
                    onPress={() => {
                      haptic('success');
                      dispatch({ type: 'claimQuest', id: q.id, reward: q.reward });
                    }}
                  >
                    <Gem size={16} />
                    <Text style={[styles.reward, !done && { color: C.inkSoft }]}>{q.reward}</Text>
                  </Button3D>
                )}
              </View>
            );
          })}
        </View>

        {/* smart review */}
        <View style={[styles.card, styles.feature, { backgroundColor: C.indigoLight }]}>
          <View style={{ flex: 1 }}>
            <Text style={styles.featureKicker}>RIPASSO INTELLIGENTE</Text>
            <Text style={styles.featureTitle}>{due > 0 ? `${due} ${due === 1 ? 'cartolina' : 'cartoline'} da ripassare` : state.learned.length ? 'Tutto ripassato!' : 'Ancora nessuna cartolina'}</Text>
            <Text style={styles.featureText}>
              Ti riproponiamo i segni proprio quando stai per dimenticarli: più li indovini, più si allungano le pause.
            </Text>
            <Button3D title={due > 0 ? 'Ripassa ora' : state.learned.length ? 'Allenati comunque' : 'Prova con le prime lettere'} variant="indigo" style={{ marginTop: 12 }} onPress={onPractice} />
          </View>
        </View>

        {/* lightning */}
        <View style={[styles.card, styles.feature, { backgroundColor: C.sunLight }]}>
          <View style={{ flex: 1 }}>
            <Text style={styles.featureKicker}>SFIDA LAMPO · 60 SECONDI</Text>
            <Text style={styles.featureTitle}>Record: {state.lightningBest}</Text>
            <Text style={styles.featureText}>Riconosci più cartoline che puoi prima che scada il tempo.</Text>
            <Button3D title="Gioca" variant="sun" style={{ marginTop: 12 }} onPress={onLightning} />
          </View>
          <Mascot size={86} mood="think" animate={false} />
        </View>

        {/* shop */}
        <Text style={[styles.section, { marginTop: 22 }]}>Bottega</Text>
        <View style={styles.card}>
          <ShopRow
            emoji="🧊"
            title="Protezione serie"
            desc={`Salva la serie se salti un giorno. Ne hai ${state.streakFreezes}/${MAX_FREEZES}.`}
            price={FREEZE_COST}
            disabled={state.streakFreezes >= MAX_FREEZES || state.gems < FREEZE_COST}
            onBuy={() => {
              haptic('success');
              dispatch({ type: 'buyFreeze' });
            }}
          />
          <ShopRow
            emoji={<Bolt size={26} color={C.plum} />}
            title="PE doppi per 15 minuti"
            desc={isDoubleXp ? `Attivo! Ancora ${boostLeft}.` : 'Ogni lezione vale il doppio.'}
            price={DOUBLE_XP_COST}
            disabled={state.gems < DOUBLE_XP_COST}
            onBuy={() => {
              haptic('success');
              dispatch({ type: 'buyDouble', now: Date.now() });
            }}
            border
          />
        </View>
        <Text style={styles.note}>Guadagni francobolli con lezioni, missioni, forzieri e sfide lampo.</Text>
      </ScrollView>
    </View>
  );
}

function ShopRow({
  emoji,
  title,
  desc,
  price,
  disabled,
  onBuy,
  border,
}: {
  emoji: React.ReactNode;
  title: string;
  desc: string;
  price: number;
  disabled: boolean;
  onBuy: () => void;
  border?: boolean;
}) {
  return (
    <View style={[styles.quest, border && styles.questBorder]}>
      <View style={styles.shopIcon}>{typeof emoji === 'string' ? <Text style={{ fontSize: 24 }}>{emoji}</Text> : emoji}</View>
      <View style={{ flex: 1 }}>
        <Text style={styles.questTitle}>{title}</Text>
        <Text style={styles.shopDesc}>{desc}</Text>
      </View>
      <Button3D variant="white" height={38} disabled={disabled} onPress={onBuy}>
        <Gem size={16} />
        <Text style={[styles.reward, disabled && { color: C.inkSoft }]}>{price}</Text>
      </Button3D>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 10 },
  section: { fontFamily: F.display, fontSize: 22, color: C.ink, marginBottom: 10 },
  sectionNote: { fontFamily: F.hand, fontSize: 20, color: C.inkSoft },
  card: {
    backgroundColor: C.white,
    borderWidth: 2.5,
    borderColor: C.ink,
    borderRadius: 20,
    boxShadow: `0px 4px 0px ${C.ink}`,
    marginBottom: 16,
  },
  quest: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  questBorder: { borderTopWidth: 2, borderTopColor: C.line, borderStyle: 'dashed' },
  questTitle: { fontFamily: F.heavy, fontSize: 15, color: C.ink },
  qRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  qTrack: { flex: 1, height: 12, borderRadius: 6, borderWidth: 2, borderColor: C.ink, backgroundColor: C.paper, overflow: 'hidden' },
  qFill: { height: '100%' },
  qNum: { fontFamily: F.heavy, fontSize: 12, color: C.inkSoft, minWidth: 34, textAlign: 'right' },
  claimed: { fontFamily: F.display, fontSize: 24, color: C.mintText, width: 60, textAlign: 'center' },
  reward: { fontFamily: F.display, fontSize: 15, color: C.ink },
  feature: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 8 },
  featureKicker: { fontFamily: F.heavy, fontSize: 12, color: C.inkSoft, letterSpacing: 1.2 },
  featureTitle: { fontFamily: F.display, fontSize: 21, color: C.ink, marginTop: 2 },
  featureText: { fontFamily: F.regular, fontSize: 14, color: C.ink, marginTop: 4, lineHeight: 19 },
  shopIcon: { width: 48, height: 48, borderRadius: 14, borderWidth: 2, borderColor: C.ink, backgroundColor: C.paper, alignItems: 'center', justifyContent: 'center' },
  shopDesc: { fontFamily: F.regular, fontSize: 13, color: C.inkSoft, marginTop: 2 },
  note: { fontFamily: F.hand, fontSize: 19, color: C.inkSoft, textAlign: 'center', marginTop: 4 },
});
