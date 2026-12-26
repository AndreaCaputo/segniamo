import React, { useMemo, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGame } from '../state/GameContext';
import { ALL_LESSONS, LessonDef, SIGN_BY_ID, UNITS, UnitDef } from '../data/course';
import { C, F, UNIT_COLORS, onColor } from '../theme';
import StatsBar from '../components/StatsBar';
import Mascot from '../components/Mascot';
import Postcard from '../components/Postcard';
import { Bounce, Button3D, PostStamp, StampLabel } from '../components/ui';
import { Check, Chest, Lock, Star, Trophy } from '../components/Icons';
import { Sheet } from '../components/Sheet';
import { dayKey, hoursToMidnight } from '../utils/date';
import { lessonXp } from '../logic/lessonGenerator';
import { dueSigns, mastery } from '../logic/srs';
import { activeToday } from '../logic/streak';
import { Flame } from '../components/Icons';

const OFFSETS = [0, 64, 84, 40, -30, -74, -52, 0];
const ROW_H = 118;
const NODE = 74;
const STAMP_GAP = 90 + NODE / 2 + 12; // from the wrap edge to just past the node ring

type Status = 'done' | 'current' | 'locked';

export default function HomeScreen({ onStart }: { onStart: (id: string | null) => void }) {
  const { state, dispatch, haptic, isDoubleXp } = useGame();
  const { width } = useWindowDimensions();
  const [selected, setSelected] = useState<{ lesson: LessonDef; unitIndex: number; li: number } | null>(null);
  const [guide, setGuide] = useState<UnitDef | null>(null);
  const [chestReward, setChestReward] = useState<number | null>(null);

  const currentId = useMemo(() => ALL_LESSONS.find((l) => !(state.completed[l.id] > 0))?.id ?? null, [state.completed]);
  const statusOf = (l: LessonDef): Status => (state.completed[l.id] > 0 ? 'done' : l.id === currentId ? 'current' : 'locked');

  const todayXp = state.xpByDay[dayKey()] ?? 0;
  const due = dueSigns(state);
  const center = Math.min(width, 520) / 2;

  const startLesson = (l: LessonDef) => {
    setSelected(null);
    if (l.kind === 'chest') {
      const gems = 15 + Math.floor(Math.random() * 16);
      dispatch({ type: 'chest', id: l.id, gems });
      haptic('success');
      setChestReward(gems);
      return;
    }
    onStart(l.id);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <StatsBar />
      <ScrollView contentContainerStyle={{ paddingBottom: 60, alignItems: 'center' }}>
        <View style={{ width: '100%', maxWidth: 520 }}>
          {/* streak at risk */}
          {!activeToday(state) && (state.streak > 0 || state.lessonsDone > 0) && (
            <View style={[styles.risk, state.streak === 0 && { backgroundColor: C.sunLight }]}>
              <Flame size={40} muted={state.streak === 0} />
              <View style={{ flex: 1 }}>
                <Text style={styles.riskTitle}>
                  {state.streak > 0 ? `Serie di ${state.streak} ${state.streak === 1 ? 'giorno' : 'giorni'} a rischio!` : 'Accendi una nuova serie'}
                </Text>
                <Text style={styles.riskText}>
                  {state.streak > 0 ? `Si spegne tra ${hoursToMidnight()} h. Basta una lezione.` : 'Una lezione oggi e la fiamma riparte.'}
                </Text>
              </View>
              <Button3D
                title={state.streak > 0 ? 'Salvala' : 'Via'}
                variant="coral"
                height={40}
                onPress={() => onStart(state.learned.length >= 4 ? null : currentId)}
              />
            </View>
          )}

          {/* today */}
          <View style={styles.todayRow}>
            <View style={[styles.goalCard, { flex: 1 }]}>
              <Text style={styles.goalKicker}>OGGI</Text>
              <Text style={styles.goalVal}>
                {Math.min(todayXp, state.dailyGoal)}
                <Text style={styles.goalOf}> / {state.dailyGoal} PE</Text>
              </Text>
              <View style={styles.goalTrack}>
                <View style={[styles.goalFill, { width: `${Math.min(100, (todayXp / state.dailyGoal) * 100)}%` }]} />
              </View>
            </View>
            {state.learned.length > 0 && (
              <Pressable style={[styles.goalCard, styles.reviewCard]} onPress={() => onStart(null)}>
                <Text style={[styles.goalKicker, { color: C.indigoDark }]}>RIPASSO</Text>
                <Text style={styles.goalVal}>{due.length}</Text>
                <Text style={styles.reviewText}>{due.length === 1 ? 'cartolina' : 'cartoline'} →</Text>
              </Pressable>
            )}
          </View>

          {UNITS.map((unit, ui) => {
            const col = UNIT_COLORS[ui % UNIT_COLORS.length];
            const doneCount = unit.lessons.filter((l) => state.completed[l.id] > 0).length;
            const points = unit.lessons.map((_, li) => ({ x: center + OFFSETS[li % OFFSETS.length], y: li * ROW_H + NODE / 2 + 54 }));
            const d = points.reduce((acc, p, i) => {
              if (i === 0) return `M${p.x} ${p.y}`;
              const prev = points[i - 1];
              const my = (prev.y + p.y) / 2;
              return `${acc} C ${prev.x} ${my}, ${p.x} ${my}, ${p.x} ${p.y}`;
            }, '');
            return (
              <View key={unit.id}>
                {/* unit sign-post */}
                <View style={[styles.unitCard, { backgroundColor: col.light }]}>
                  <View style={[styles.unitStrip, { backgroundColor: col.main }]} />
                  <PostStamp size={52} color={C.white} rotate={-6}>
                    <Text style={{ fontSize: 22 }}>{unit.emoji}</Text>
                  </PostStamp>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.unitKicker}>
                      {unit.title.toUpperCase()} · {doneCount}/{unit.lessons.length}
                    </Text>
                    <Text style={styles.unitTitle}>{unit.subtitle}</Text>
                  </View>
                  <Pressable onPress={() => setGuide(unit)} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Guida ${unit.title}`} style={styles.guideBtn}>
                    <Text style={styles.guideText}>Guida</Text>
                  </Pressable>
                </View>

                <View style={{ height: unit.lessons.length * ROW_H + 30 }}>
                  <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
                    <Path d={d} stroke={C.ink} strokeWidth={3} strokeDasharray="2 9" strokeLinecap="round" fill="none" opacity={0.45} />
                  </Svg>
                  {unit.lessons.length > 2 && (
                    <View
                      style={[styles.deco, { top: ROW_H * 1.1, left: center - 160 }]} // the path bends right here, so the left side is free
                      pointerEvents="none"
                    >
                      <Mascot size={80} mood={ui === 0 ? 'wave' : ui % 3 === 1 ? 'think' : 'happy'} animate={ui < 2} />
                    </View>
                  )}
                  {unit.lessons.map((l, li) => {
                    const st = statusOf(l);
                    const p = points[li];
                    return (
                      <View key={l.id} style={[styles.nodeWrap, { left: p.x - 90, top: p.y - NODE / 2 }, st === 'current' && { zIndex: 2 }]}>
                        {st === 'current' && (
                          // beside the node, towards the screen centre, so it never covers the previous label
                          <View style={[styles.hereTag, p.x >= center ? { right: STAMP_GAP, alignItems: 'flex-end' } : { left: STAMP_GAP, alignItems: 'flex-start' }]} pointerEvents="none">
                            <Bounce>
                              <StampLabel text={l.kind === 'chest' ? 'APRIMI' : 'SEI QUI'} color={C.coralText} rotate={-4} size={13} />
                            </Bounce>
                          </View>
                        )}
                        <PathNode
                          lesson={l}
                          status={st}
                          color={col.main}
                          onPress={() => {
                            haptic('tap');
                            setSelected({ lesson: l, unitIndex: ui, li });
                          }}
                        />
                        <Text style={[styles.nodeLabel, st === 'locked' && { color: C.inkSoft }]} numberOfLines={1}>
                          {l.title}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            );
          })}

          <View style={{ alignItems: 'center', padding: 24 }}>
            <Mascot size={110} mood="cheer" />
            <Text style={styles.soon}>Nuove tappe in arrivo!</Text>
          </View>
        </View>
      </ScrollView>

      <Sheet visible={!!selected} onClose={() => setSelected(null)}>
        {selected && <LessonSheet sel={selected} status={statusOf(selected.lesson)} isDouble={isDoubleXp} onStart={startLesson} />}
      </Sheet>

      <Sheet visible={chestReward !== null} onClose={() => setChestReward(null)}>
        <View style={{ alignItems: 'center', gap: 10 }}>
          <Chest size={90} open />
          <Text style={styles.sheetTitle}>{chestReward} francobolli!</Text>
          <Text style={styles.sheetSub}>Spendili nella Bottega, dentro Sfide.</Text>
          <Button3D title="Evviva" variant="sun" style={{ alignSelf: 'stretch', marginTop: 8 }} onPress={() => setChestReward(null)} />
        </View>
      </Sheet>

      <UnitGuide unit={guide} onClose={() => setGuide(null)} />
    </View>
  );
}

function LessonSheet({
  sel,
  status,
  isDouble,
  onStart,
}: {
  sel: { lesson: LessonDef; unitIndex: number; li: number };
  status: Status;
  isDouble: boolean;
  onStart: (l: LessonDef) => void;
}) {
  const { state } = useGame();
  const { lesson: l, unitIndex, li } = sel;
  const unit = UNITS[unitIndex];
  const signs = l.signs.map((id) => SIGN_BY_ID[id]).filter(Boolean).slice(0, 4);
  const kind = l.kind === 'review' ? 'Ripasso' : l.kind === 'spell' ? 'Dattilologia' : l.kind === 'chest' ? 'Forziere' : 'Nuove cartoline';
  return (
    <View>
      <Text style={styles.unitKicker}>
        {unit.title.toUpperCase()} · TAPPA {li + 1} · {kind.toUpperCase()}
      </Text>
      <Text style={styles.sheetTitleLeft}>{l.title}</Text>
      {status === 'locked' ? (
        <Text style={[styles.sheetSub, { textAlign: 'left', marginTop: 6 }]}>Completa le tappe precedenti per arrivare qui.</Text>
      ) : l.kind === 'chest' && status === 'done' ? (
        <Text style={[styles.sheetSub, { textAlign: 'left', marginTop: 6 }]}>Forziere già aperto.</Text>
      ) : (
        <>
          {signs.length > 0 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingVertical: 14, paddingHorizontal: 2 }}>
              {signs.map((s, i) => (
                <Postcard
                  key={s.id}
                  sign={s}
                  size="sm"
                  hideWord={!state.learned.includes(s.id)}
                  mastery={state.learned.includes(s.id) ? mastery(state, s.id) : undefined}
                  animate={false}
                  tilt={i % 2 ? 2 : -2}
                  style={{ width: 122 }}
                />
              ))}
            </ScrollView>
          )}
          {l.kind === 'spell' && (
            <Text style={[styles.sheetSub, { textAlign: 'left', marginVertical: 12 }]}>Leggi e compita parole lettera per lettera con l’alfabeto manuale.</Text>
          )}
          <Button3D
            title={l.kind === 'chest' ? 'Apri il forziere' : status === 'done' ? `Rifalla · +${lessonXp(l, false, isDouble)} PE` : `Parti · +${lessonXp(l, false, isDouble)} PE`}
            variant={l.kind === 'chest' ? 'sun' : 'coral'}
            style={{ marginTop: 6 }}
            onPress={() => onStart(l)}
          />
        </>
      )}
    </View>
  );
}

function PathNode({ lesson, status, color, onPress }: { lesson: LessonDef; status: Status; color: string; onPress: () => void }) {
  const locked = status === 'locked';
  const bg = locked ? C.paper : lesson.kind === 'chest' ? C.sunLight : color;
  const fg = onColor(bg);
  let icon: React.ReactNode;
  if (lesson.kind === 'chest') icon = <Chest size={44} open={status === 'done'} />;
  else if (lesson.kind === 'review') icon = <Trophy size={34} color={locked ? C.inkSoft : fg} />;
  else if (locked) icon = <Lock size={26} color={C.inkSoft} />;
  else if (status === 'done') icon = <Check size={34} color={fg} />;
  else if (lesson.kind === 'spell') icon = <Text style={{ fontFamily: F.hand, color: fg, fontSize: 32 }}>Aa</Text>;
  else icon = <Star size={34} color={fg} />;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${lesson.title}, ${status === 'done' ? 'completata' : status === 'current' ? 'tappa attuale' : 'bloccata'}`}
    >
      {({ pressed }) => (
        <View style={status === 'current' ? [styles.ring, { borderColor: color }] : undefined}>
          <View
            style={[
              styles.node,
              {
                backgroundColor: bg,
                borderStyle: locked ? 'dashed' : 'solid',
                borderColor: locked ? C.inkFaint : C.ink,
                boxShadow: locked || pressed ? 'none' : `0px 5px 0px ${C.ink}`,
                transform: [{ translateY: pressed ? 4 : 0 }],
              },
            ]}
          >
            {icon}
          </View>
        </View>
      )}
    </Pressable>
  );
}

function UnitGuide({ unit, onClose }: { unit: UnitDef | null; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const { state } = useGame();
  const signs = unit ? Array.from(new Set(unit.lessons.flatMap((l) => l.signs))).map((id) => SIGN_BY_ID[id]).filter(Boolean) : [];
  return (
    <Modal visible={!!unit} animationType={Platform.OS === 'web' ? 'fade' : 'slide'} onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: C.paper }}>
        <View style={[styles.guideHeader, { paddingTop: insets.top + 14 }]}>
          <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel="Chiudi" style={styles.closeBtn}>
            <Text style={{ fontSize: 18, color: C.ink, fontFamily: F.heavy }}>✕</Text>
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={styles.unitKicker}>GUIDA · {unit?.title.toUpperCase()}</Text>
            <Text style={styles.sheetTitleLeft}>{unit?.subtitle}</Text>
          </View>
        </View>
        <ScrollView contentContainerStyle={{ padding: 16, gap: 18, paddingBottom: 40, maxWidth: 520, alignSelf: 'center', width: '100%' }}>
          {signs.length === 0 ? (
            <Text style={styles.sheetSub}>In questa unità usi l’alfabeto per compitare parole e nomi, lettera per lettera.</Text>
          ) : (
            <Text style={styles.guideHint}>Tocca una cartolina per leggere il retro ↻</Text>
          )}
          {signs.map((s, i) => (
            <Postcard key={s.id} sign={s} size="lg" flippable tilt={i % 2 ? 1 : -1} mastery={mastery(state, s.id)} />
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  risk: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 12,
    borderWidth: 2.5,
    borderColor: C.ink,
    borderRadius: 18,
    backgroundColor: C.coralLight,
    boxShadow: `0px 4px 0px ${C.ink}`,
  },
  riskTitle: { fontFamily: F.display, fontSize: 16, color: C.ink },
  riskText: { fontFamily: F.bold, fontSize: 13, color: C.inkSoft, marginTop: 2 },
  todayRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, marginTop: 4 },
  goalCard: {
    backgroundColor: C.white,
    borderWidth: 2.5,
    borderColor: C.ink,
    borderRadius: 18,
    padding: 12,
    boxShadow: `0px 4px 0px ${C.ink}`,
  },
  reviewCard: { backgroundColor: C.indigoLight, width: 118 },
  reviewText: { fontFamily: F.hand, fontSize: 18, color: C.indigoDark },
  goalKicker: { fontFamily: F.heavy, fontSize: 12, color: C.coralText, letterSpacing: 1.2 },
  goalVal: { fontFamily: F.display, fontSize: 26, color: C.ink },
  goalOf: { fontFamily: F.bold, fontSize: 14, color: C.inkSoft },
  goalTrack: { height: 12, borderRadius: 6, borderWidth: 2, borderColor: C.ink, backgroundColor: C.paper, overflow: 'hidden', marginTop: 6 },
  goalFill: { height: '100%', backgroundColor: C.sun },
  unitCard: {
    marginHorizontal: 16,
    marginTop: 26,
    borderRadius: 20,
    borderWidth: 2.5,
    borderColor: C.ink,
    padding: 14,
    paddingLeft: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    overflow: 'hidden',
    boxShadow: `0px 4px 0px ${C.ink}`,
  },
  unitStrip: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 12, borderRightWidth: 2.5, borderColor: C.ink },
  unitKicker: { fontFamily: F.heavy, fontSize: 12, color: C.inkSoft, letterSpacing: 1.1 },
  unitTitle: { fontFamily: F.display, fontSize: 19, color: C.ink, marginTop: 1, letterSpacing: -0.3 },
  guideBtn: { borderWidth: 2, borderColor: C.ink, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 6, backgroundColor: C.white },
  guideText: { fontFamily: F.heavy, fontSize: 13, color: C.ink },
  deco: { position: 'absolute' },
  nodeWrap: { position: 'absolute', width: 180, alignItems: 'center' },
  hereTag: { position: 'absolute', top: NODE / 2 - 16, width: 110 },
  ring: { borderWidth: 3, borderStyle: 'dashed', borderRadius: 60, padding: 6, marginTop: 6 },
  node: {
    width: NODE,
    height: NODE,
    borderRadius: NODE / 2,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeLabel: { fontFamily: F.hand, fontSize: 18, color: C.ink, marginTop: 6, paddingHorizontal: 6, borderRadius: 8, backgroundColor: C.paper },
  soon: { fontFamily: F.hand, fontSize: 24, color: C.inkSoft, marginTop: 6 },
  sheetTitle: { fontFamily: F.display, fontSize: 24, color: C.ink, textAlign: 'center' },
  sheetTitleLeft: { fontFamily: F.display, fontSize: 24, color: C.ink, letterSpacing: -0.4 },
  sheetSub: { fontFamily: F.bold, fontSize: 15, color: C.inkSoft, textAlign: 'center' },
  guideHeader: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderBottomWidth: 2.5, borderBottomColor: C.ink },
  closeBtn: { width: 38, height: 38, borderRadius: 19, borderWidth: 2, borderColor: C.ink, alignItems: 'center', justifyContent: 'center', backgroundColor: C.white },
  guideHint: { fontFamily: F.hand, fontSize: 20, color: C.inkSoft, textAlign: 'center' },
});
