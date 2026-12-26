import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Review, useGame } from '../state/GameContext';
import { LESSON_BY_ID } from '../data/course';
import { Exercise, buildLesson, buildPractice, lessonXp, signsOf } from '../logic/lessonGenerator';
import { Button3D, ProgressBar, StampLabel } from '../components/ui';
import { Cross } from '../components/Icons';
import { Sheet } from '../components/Sheet';
import Mascot from '../components/Mascot';
import { C, F } from '../theme';
import {
  Answer,
  BuildEx,
  IntroEx,
  MatchEx,
  MirrorEx,
  ProduceEx,
  ReadEx,
  RecognizeEx,
  SpellEx,
  TrueFalseEx,
} from '../exercises/Exercises';
import { dayKey } from '../utils/date';
import { MILESTONES, Milestone } from '../logic/streak';
import { currentDaily } from '../logic/quests';
import { reducer } from '../state/reducer';
import { useBack } from '../utils/useBack';

export interface LessonResult {
  xp: number;
  accuracy: number;
  seconds: number;
  perfect: boolean;
  streakExtended: boolean;
  streak: number;
  practice: boolean;
  newCards: string[];
  bestCombo: number;
  milestone?: Milestone;
  goalReached: boolean;
}

const PRAISE = ['ESATTO!', 'PERFETTO!', 'BRAVO!', 'CENTRATO!', 'OTTIMO!', 'SÌ!'];
const SELF_PACED = new Set<Exercise['kind']>(['intro', 'match', 'mirror']);

/** Rhythm meter: answers in a row give a small XP bonus. */
function Rhythm({ combo }: { combo: number }) {
  const level = Math.min(5, combo);
  return (
    <View style={styles.rhythm}>
      {Array.from({ length: 5 }).map((_, i) => (
        <View key={i} style={[styles.rhythmBar, { height: 6 + i * 3 }, i < level && { backgroundColor: i < 2 ? C.sun : i < 4 ? C.orange : C.coral }]} />
      ))}
    </View>
  );
}

export default function LessonScreen({
  lessonId,
  onExit,
  onFinish,
}: {
  lessonId: string | null;
  onExit: () => void;
  onFinish: (r: LessonResult) => void;
}) {
  const { state, dispatch, haptic, isDoubleXp } = useGame();
  const insets = useSafeAreaInsets();
  const lesson = lessonId ? LESSON_BY_ID[lessonId] : null;
  const practice = !lesson;

  const initial = useMemo(() => (lesson ? buildLesson(lesson, state) : buildPractice(state)), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [queue, setQueue] = useState<Exercise[]>(initial);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [checked, setChecked] = useState(false);
  // what the feedback sheet shows: frozen at "Controlla" and kept while the sheet slides away
  const [verdict, setVerdict] = useState<Answer | null>(null);
  const [combo, setCombo] = useState(0);
  const [quitOpen, setQuitOpen] = useState(false);
  useBack(() => {
    setQuitOpen(true);
    return true;
  });

  const stats = useRef({
    graded: 0,
    correct: 0,
    bestCombo: 0,
    bonus: 0,
    mistakes: new Set<string>(),
    seen: new Set<string>(),
    start: Date.now(),
  });
  const sheetY = useRef(new Animated.Value(400)).current;
  const stampScale = useRef(new Animated.Value(0)).current;

  const ex = queue[index];
  const progress = index / queue.length;

  const finish = useCallback(() => {
    const s = stats.current;
    const perfect = s.mistakes.size === 0;
    const xp = lessonXp(lesson, perfect, isDoubleXp) + s.bonus;
    const learned = lesson && lesson.kind !== 'spell' ? lesson.signs : [];
    const reviews: Review[] = Array.from(s.seen).map((id) => ({ id, correct: !s.mistakes.has(id) }));
    const action = { type: 'finish', lessonId, xp, perfect, learned, reviews, bestCombo: s.bestCombo } as const;
    // preview with the reducer itself, so the summary always matches what gets saved
    const after = reducer(state, action);
    const rewards = after.streakRewards;
    const milestone = rewards !== state.streakRewards && rewards.length ? MILESTONES.find((m) => m.days === rewards[rewards.length - 1]) : undefined;
    dispatch(action);
    onFinish({
      xp,
      accuracy: s.graded ? Math.round((s.correct / s.graded) * 100) : 100,
      seconds: Math.round((Date.now() - s.start) / 1000),
      perfect,
      streakExtended: state.lastActive !== dayKey(),
      streak: after.streak,
      milestone,
      goalReached: !!after.daily.goalReached && !currentDaily(state).goalReached,
      practice,
      newCards: learned.filter((id) => !state.learned.includes(id)),
      bestCombo: s.bestCombo,
    });
  }, [lesson, lessonId, isDoubleXp, state, dispatch, onFinish, practice]);

  const next = useCallback(() => {
    Animated.timing(sheetY, { toValue: 400, duration: 150, useNativeDriver: true }).start();
    setChecked(false);
    setAnswer(null);
    if (index + 1 >= queue.length) {
      finish();
      return;
    }
    setIndex((i) => i + 1);
  }, [index, queue.length, finish, sheetY]);

  const check = () => {
    if (!answer || !ex || checked) return;
    setChecked(true);
    setVerdict(answer);
    const s = stats.current;
    s.graded++;
    signsOf(ex).forEach((id) => s.seen.add(id));
    if (answer.correct) {
      s.correct++;
      const c = combo + 1;
      setCombo(c);
      s.bestCombo = Math.max(s.bestCombo, c);
      if (c > 0 && c % 5 === 0) s.bonus += 2;
      haptic('success');
    } else {
      setCombo(0);
      haptic('error');
      signsOf(ex).forEach((id) => s.mistakes.add(id));
      // each exercise comes back once
      if (!ex.key.endsWith('_r')) {
        setQueue((q) => [...q, { ...ex, key: `${ex.key}_r` } as Exercise]);
      }
    }
    stampScale.setValue(1.8);
    Animated.parallel([
      Animated.timing(sheetY, { toValue: 0, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.spring(stampScale, { toValue: 1, friction: 4, useNativeDriver: true }),
    ]).start();
  };

  const praise = useMemo(() => PRAISE[Math.floor(Math.random() * PRAISE.length)], [index]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ex) return null;

  const props = { locked: checked, onChange: setAnswer, onDone: next };
  let body: React.ReactNode;
  switch (ex.kind) {
    case 'intro':
      body = <IntroEx ex={ex} {...props} />;
      break;
    case 'recognize':
      body = <RecognizeEx ex={ex} {...props} />;
      break;
    case 'produce':
      body = <ProduceEx ex={ex} {...props} />;
      break;
    case 'truefalse':
      body = <TrueFalseEx ex={ex} {...props} />;
      break;
    case 'match':
      body = <MatchEx ex={ex} {...props} />;
      break;
    case 'spell':
      body = <SpellEx ex={ex} {...props} />;
      break;
    case 'read':
      body = <ReadEx ex={ex} {...props} />;
      break;
    case 'mirror':
      body = <MirrorEx ex={ex} {...props} />;
      break;
    case 'build':
      body = <BuildEx ex={ex} {...props} />;
      break;
  }

  const ok = verdict?.correct;

  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <View style={styles.header}>
        <Pressable onPress={() => setQuitOpen(true)} hitSlop={12} accessibilityLabel="Esci" style={styles.close}>
          <Cross size={18} color={C.ink} />
        </Pressable>
        <ProgressBar progress={progress} />
        <Rhythm combo={combo} />
      </View>
      {combo >= 3 && !SELF_PACED.has(ex.kind) && (
        <Text style={styles.combo}>
          {combo} di fila{combo >= 5 ? ' · bonus ritmo!' : ''}
        </Text>
      )}

      <View key={ex.key} style={{ flex: 1 }}>
        {body}
      </View>

      {!SELF_PACED.has(ex.kind) && (
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <Button3D title="Controlla" variant="coral" disabled={!answer} onPress={check} />
        </View>
      )}

      <Animated.View
        pointerEvents={checked ? 'auto' : 'none'}
        aria-hidden={!checked}
        style={[
          styles.feedback,
          { backgroundColor: ok ? C.mintLight : C.coralLight, paddingBottom: Math.max(insets.bottom, 16), transform: [{ translateY: sheetY }] },
        ]}
      >
        <View style={styles.feedbackRow}>
          <Animated.View style={{ transform: [{ scale: stampScale }] }}>
            <StampLabel text={ok ? praise : 'QUASI…'} color={ok ? C.mintText : C.coralText} rotate={ok ? -8 : 6} size={20} />
          </Animated.View>
          <View style={{ flex: 1 }}>
            {ok ? (
              <Text style={[styles.feedbackText, { color: C.mintText }]}>
                {combo >= 5 ? `${combo} di fila, che ritmo!` : 'Cartolina timbrata.'}
              </Text>
            ) : (
              <>
                <Text style={[styles.feedbackText, { color: C.coralText }]}>La risposta giusta:</Text>
                <Text style={styles.feedbackSol}>{verdict?.solution}</Text>
              </>
            )}
          </View>
        </View>
        {/* the sheet stays mounted off-screen: only act when it is open */}
        <Button3D title="Avanti" variant={ok ? 'mint' : 'coral'} onPress={checked ? next : undefined} />
      </Animated.View>

      <Sheet visible={quitOpen} onClose={() => setQuitOpen(false)}>
        <View style={{ alignItems: 'center', gap: 10 }}>
          <Mascot size={90} mood="sad" />
          <Text style={styles.sheetTitle}>Vuoi davvero andare via?</Text>
          <Text style={styles.sheetSub}>Se esci adesso i progressi di questa lezione andranno persi.</Text>
          <Button3D title="Resto e continuo" variant="indigo" style={{ alignSelf: 'stretch', marginTop: 8 }} onPress={() => setQuitOpen(false)} />
          <Button3D
            title="Esci dalla lezione"
            variant="ghost"
            textStyle={{ color: C.coralText }}
            onPress={() => {
              setQuitOpen(false);
              onExit();
            }}
          />
        </View>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6 },
  close: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderColor: C.ink, alignItems: 'center', justifyContent: 'center', backgroundColor: C.white },
  rhythm: { flexDirection: 'row', alignItems: 'flex-end', gap: 2, height: 20 },
  rhythmBar: { width: 5, borderRadius: 2, backgroundColor: C.paperDark, borderWidth: 1, borderColor: C.ink },
  combo: { fontFamily: F.hand, color: C.coral, fontSize: 20, paddingHorizontal: 18, textAlign: 'right' },
  footer: { paddingHorizontal: 16, paddingTop: 12, borderTopWidth: 2.5, borderTopColor: C.ink, backgroundColor: C.paper },
  feedback: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 16,
    paddingTop: 20,
    gap: 16,
    zIndex: 10,
    elevation: 10,
    borderTopWidth: 2.5,
    borderTopColor: C.ink,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  feedbackRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  feedbackText: { fontFamily: F.heavy, fontSize: 15 },
  feedbackSol: { fontFamily: F.hand, fontSize: 24, color: C.ink, marginTop: 2 },
  sheetTitle: { fontFamily: F.display, fontSize: 22, color: C.ink, textAlign: 'center' },
  sheetSub: { fontFamily: F.bold, fontSize: 15, color: C.inkSoft, textAlign: 'center' },
});
