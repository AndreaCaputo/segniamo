import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Review, useGame } from '../state/GameContext';
import { Exercise, learnedOrStarter, lightningQuestion } from '../logic/lessonGenerator';
import Postcard from '../components/Postcard';
import Mascot from '../components/Mascot';
import { Button3D, ChoiceCard, PopIn, StampLabel } from '../components/ui';
import { Cross } from '../components/Icons';
import { C, F } from '../theme';
import { useBack } from '../utils/useBack';

const DURATION = 60;

type Q = Extract<Exercise, { kind: 'recognize' | 'truefalse' }>;

export default function LightningScreen({ onExit }: { onExit: () => void }) {
  const { state, dispatch, haptic } = useGame();
  const insets = useSafeAreaInsets();
  const pool = useMemo(() => learnedOrStarter(state), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [phase, setPhase] = useState<'ready' | 'play' | 'done'>('ready');
  const [left, setLeft] = useState(DURATION);
  const [q, setQ] = useState<Q>(() => lightningQuestion(pool) as Q);
  const [score, setScore] = useState(0);
  const [flash, setFlash] = useState<'ok' | 'ko' | null>(null);
  const reviews = useRef<Review[]>([]);
  const prevBest = useRef(state.lightningBest);
  const timerW = useRef(new Animated.Value(1)).current;

  useBack(() => {
    if (phase === 'play') setPhase('done');
    else onExit();
    return true;
  });

  useEffect(() => {
    if (phase !== 'play') return;
    Animated.timing(timerW, { toValue: 0, duration: DURATION * 1000, useNativeDriver: false }).start();
    const t = setInterval(() => {
      setLeft((l) => {
        if (l <= 1) {
          clearInterval(t);
          setPhase('done');
          return 0;
        }
        return l - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [phase, timerW]);

  useEffect(() => {
    if (phase === 'done' && reviews.current.length > 0) {
      dispatch({ type: 'lightning', score, xp: score * 2, reviews: reviews.current });
    }
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const answer = (correct: boolean) => {
    if (flash) return;
    reviews.current.push({ id: q.sign.id, correct });
    if (correct) {
      setScore((s) => s + 1);
      haptic('success');
    } else haptic('error');
    setFlash(correct ? 'ok' : 'ko');
    setTimeout(() => {
      setFlash(null);
      setQ(lightningQuestion(pool) as Q);
    }, correct ? 250 : 600);
  };

  if (phase === 'ready') {
    return (
      <View style={[styles.wrap, styles.center, { paddingBottom: Math.max(insets.bottom, 20) }]}>
        <Mascot size={130} mood="think" />
        <Text style={styles.big}>Sfida lampo</Text>
        <Text style={styles.sub}>60 secondi. Riconosci più cartoline che puoi.{'\n'}Ogni risposta giusta vale 2 PE.</Text>
        <Text style={styles.best}>Il tuo record: {state.lightningBest}</Text>
        <Button3D title="Via!" variant="coral" style={{ alignSelf: 'stretch', marginTop: 24 }} onPress={() => setPhase('play')} />
        <Button3D title="Torna indietro" variant="ghost" onPress={onExit} />
      </View>
    );
  }

  if (phase === 'done') {
    const record = score > prevBest.current;
    return (
      <View style={[styles.wrap, styles.center, { paddingBottom: Math.max(insets.bottom, 20) }]}>
        {record && <StampLabel text="NUOVO RECORD" color={C.coral} rotate={-8} size={20} />}
        <PopIn>
          <Text style={styles.score}>{score}</Text>
        </PopIn>
        <Text style={styles.big}>{score === 1 ? 'cartolina riconosciuta' : 'cartoline riconosciute'}</Text>
        <Text style={styles.sub}>
          +{score * 2} PE · +{Math.floor(score / 2)} {Math.floor(score / 2) === 1 ? 'francobollo' : 'francobolli'}
        </Text>
        <Mascot size={110} mood={score >= 10 ? 'cheer' : 'happy'} />
        <Button3D title="Riprova" variant="indigo" style={{ alignSelf: 'stretch', marginTop: 20 }} onPress={() => {
          reviews.current = [];
          prevBest.current = Math.max(prevBest.current, score);
          setScore(0);
          setLeft(DURATION);
          timerW.setValue(1);
          setQ(lightningQuestion(pool) as Q);
          setPhase('play');
        }} />
        <Button3D title="Fine" variant="ghost" onPress={onExit} />
      </View>
    );
  }

  const width = timerW.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 20) }]}>
      <View style={styles.header}>
        <Pressable onPress={() => setPhase('done')} style={styles.close} hitSlop={10} accessibilityRole="button" accessibilityLabel="Termina">
          <Cross size={18} color={C.ink} />
        </Pressable>
        <View style={styles.timer}>
          <Animated.View style={[styles.timerFill, { width, backgroundColor: left <= 10 ? C.coral : C.sun }]} />
        </View>
        <Text style={styles.time}>{left}s</Text>
      </View>
      <Text style={styles.scoreSmall}>⚡ {score}</Text>

      <View style={[styles.card, flash === 'ok' && { backgroundColor: C.mintLight }, flash === 'ko' && { backgroundColor: C.coralLight }]}>
        <Text style={styles.q}>
          {q.kind === 'recognize' ? 'Cosa dice?' : <>Dice <Text style={styles.qWord}>{q.sign.word}</Text>?</>}
        </Text>
        <Postcard key={q.key} sign={q.kind === 'truefalse' ? q.shown : q.sign} size="sm" hideWord animate={false} style={{ width: 190, alignSelf: 'center' }} />
      </View>

      {q.kind === 'recognize' ? (
        <View style={styles.grid}>
          {q.options.map((o) => (
            <ChoiceCard
              key={o.id}
              state={flash && o.id === q.sign.id ? 'correct' : null}
              onPress={() => answer(o.id === q.sign.id)}
              style={styles.opt}
            >
              <Text style={styles.optText}>{o.word}</Text>
            </ChoiceCard>
          ))}
        </View>
      ) : (
        <View style={styles.grid}>
          {[true, false].map((v) => (
            <ChoiceCard key={String(v)} state={flash && v === q.answer ? 'correct' : null} onPress={() => answer(v === q.answer)} style={styles.opt}>
              <Text style={styles.optText}>{v ? 'Sì' : 'No'}</Text>
            </ChoiceCard>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: C.paper, padding: 18 },
  center: { alignItems: 'center', justifyContent: 'center', gap: 6 },
  big: { fontFamily: F.display, fontSize: 28, color: C.ink, textAlign: 'center', marginTop: 10 },
  sub: { fontFamily: F.bold, fontSize: 15, color: C.inkSoft, textAlign: 'center', lineHeight: 21 },
  best: { fontFamily: F.hand, fontSize: 24, color: C.coral, marginTop: 8 },
  score: { fontFamily: F.display, fontSize: 96, color: C.coral, lineHeight: 104 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  close: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderColor: C.ink, alignItems: 'center', justifyContent: 'center', backgroundColor: C.white },
  timer: { flex: 1, height: 18, borderRadius: 9, borderWidth: 2.5, borderColor: C.ink, backgroundColor: C.white, overflow: 'hidden' },
  timerFill: { height: '100%' },
  time: { fontFamily: F.display, fontSize: 18, color: C.ink, width: 40, textAlign: 'right' },
  scoreSmall: { fontFamily: F.hand, fontSize: 28, color: C.coral, textAlign: 'right', marginTop: 4 },
  card: { borderRadius: 22, padding: 14, marginVertical: 10, gap: 10 },
  q: { fontFamily: F.display, fontSize: 22, color: C.ink, textAlign: 'center' },
  qWord: { fontFamily: F.hand, fontSize: 30, color: C.coral },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' },
  opt: { width: '48%', height: 64 },
  optText: { fontFamily: F.heavy, fontSize: 18, color: C.ink },
});
