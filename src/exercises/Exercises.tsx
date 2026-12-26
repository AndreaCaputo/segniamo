import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { CameraView, useCameraPermissions } from 'expo-camera';
import type { Exercise } from '../logic/lessonGenerator';
import { shuffle } from '../logic/lessonGenerator';
import type { Loc } from '../data/course';
import { LOC_LABEL, MOVE_ICON, MOVE_LABEL } from '../data/labels';
import SignView, { LOC_POINTS } from '../components/SignView';
import Postcard, { handLabel } from '../components/Postcard';
import { HandSvg } from '../components/Hand';
import Mascot from '../components/Mascot';
import { Bubble, Button3D, ChoiceCard, StampLabel } from '../components/ui';
import { CameraIcon, Check, Cross } from '../components/Icons';
import { C, F, MAX_WIDTH } from '../theme';
import { useGame } from '../state/GameContext';

export interface Answer {
  correct: boolean;
  solution: string;
}

export interface ExProps<E extends Exercise['kind']> {
  ex: Extract<Exercise, { kind: E }>;
  locked: boolean;
  onChange: (a: Answer | null) => void;
  onDone: () => void;
}

const Title = ({ children, kicker }: { children: React.ReactNode; kicker?: string }) => (
  <View style={{ marginBottom: 14 }}>
    {kicker && <Text style={styles.kicker}>{kicker}</Text>}
    <Text style={styles.title}>{children}</Text>
  </View>
);

const choiceState = (locked: boolean, isRight: boolean, isSel: boolean) =>
  locked ? (isRight ? 'correct' : isSel ? 'wrong' : 'disabled') : null;

// ---------------------------------------------------------------- intro
export function IntroEx({ ex, onDone }: ExProps<'intro'>) {
  const s = ex.sign;
  return (
    <ScrollView contentContainerStyle={styles.pad}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <StampLabel text="NUOVA CARTOLINA" color={C.indigo} rotate={-4} />
        <Text style={styles.kickerRight}>la trovi poi nell’album</Text>
      </View>
      <Postcard sign={s} size="lg" flippable tilt={-1.5} />
      <View style={[styles.mascotRow, { marginTop: 18 }]}>
        <Mascot size={74} mood="wave" />
        <Bubble style={{ flex: 1 }}>
          <Text style={styles.desc}>{s.description}</Text>
          {s.tip && <Text style={[styles.desc, { color: C.indigo, marginTop: 6, fontFamily: F.bold }]}>💡 {s.tip}</Text>}
        </Bubble>
      </View>
      <Text style={styles.tryIt}>✋ Prova a farlo anche tu mentre lo guardi!</Text>
      <Button3D title="Aggiungi all’album" variant="indigo" style={{ marginTop: 10 }} onPress={onDone} />
    </ScrollView>
  );
}

// ---------------------------------------------------------------- recognize: sign -> word
export function RecognizeEx({ ex, locked, onChange }: ExProps<'recognize'>) {
  const [sel, setSel] = useState<string | null>(null);
  return (
    <ScrollView contentContainerStyle={styles.pad}>
      <Title kicker="LEGGI IL SEGNO">Cosa dice questa cartolina?</Title>
      <Postcard sign={ex.sign} size="md" hideWord style={{ alignSelf: 'center', width: 230, marginBottom: 18 }} tilt={1.5} />
      <View style={{ gap: 10 }}>
        {ex.options.map((o, i) => (
          <ChoiceCard
            key={o.id}
            selected={sel === o.id}
            state={choiceState(locked, o.id === ex.sign.id, sel === o.id)}
            onPress={() => {
              setSel(o.id);
              onChange({ correct: o.id === ex.sign.id, solution: ex.sign.word });
            }}
            style={{ height: 58 }}
          >
            <View style={styles.optRow}>
              <View style={styles.num}>
                <Text style={styles.numText}>{String.fromCharCode(65 + i)}</Text>
              </View>
              <Text style={styles.optText}>{o.word}</Text>
            </View>
          </ChoiceCard>
        ))}
      </View>
    </ScrollView>
  );
}

// ---------------------------------------------------------------- produce: word -> sign
export function ProduceEx({ ex, locked, onChange }: ExProps<'produce'>) {
  const [sel, setSel] = useState<string | null>(null);
  return (
    <ScrollView contentContainerStyle={styles.pad}>
      <Title kicker="TROVA IL SEGNO">
        Qual è il segno per <Text style={styles.handWord}>{ex.sign.word}</Text>?
      </Title>
      <View style={styles.grid}>
        {ex.options.map((o) => (
          <ChoiceCard
            key={o.id}
            selected={sel === o.id}
            state={choiceState(locked, o.id === ex.sign.id, sel === o.id)}
            onPress={() => {
              setSel(o.id);
              onChange({ correct: o.id === ex.sign.id, solution: ex.sign.word });
            }}
            style={styles.gridItem}
          >
            <SignView sign={o} size={130} animate={sel === o.id} />
          </ChoiceCard>
        ))}
      </View>
    </ScrollView>
  );
}

// ---------------------------------------------------------------- true / false
export function TrueFalseEx({ ex, locked, onChange }: ExProps<'truefalse'>) {
  const [sel, setSel] = useState<boolean | null>(null);
  const solution = ex.answer ? `Sì, è “${ex.sign.word}”` : `No, questo è “${ex.shown.word}”`;
  const choose = (v: boolean) => {
    setSel(v);
    onChange({ correct: v === ex.answer, solution });
  };
  return (
    <ScrollView contentContainerStyle={styles.pad}>
      <Title kicker="VERO O FALSO">
        Questa cartolina dice <Text style={styles.handWord}>{ex.sign.word}</Text>?
      </Title>
      <Postcard sign={ex.shown} size="md" hideWord style={{ alignSelf: 'center', width: 240, marginBottom: 20 }} tilt={-1.5} />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {[true, false].map((v) => (
          <ChoiceCard key={String(v)} selected={sel === v} state={choiceState(locked, v === ex.answer, sel === v)} onPress={() => choose(v)} style={{ flex: 1, height: 92 }}>
            <View style={[styles.tfIcon, { backgroundColor: v ? C.mint : C.coral }]}>{v ? <Check size={24} /> : <Cross size={20} />}</View>
            <Text style={styles.optText}>{v ? 'Sì' : 'No'}</Text>
          </ChoiceCard>
        ))}
      </View>
    </ScrollView>
  );
}

// ---------------------------------------------------------------- match pairs
export function MatchEx({ ex, onDone }: ExProps<'match'>) {
  const { haptic } = useGame();
  const words = useMemo(() => shuffle(ex.pairs), [ex]);
  const signs = useMemo(() => shuffle(ex.pairs), [ex]);
  const [left, setLeft] = useState<string | null>(null);
  const [right, setRight] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string[]>([]);
  const [justMatched, setJustMatched] = useState<string | null>(null);

  useEffect(() => {
    if (!left || !right) return;
    if (left === right) {
      haptic('success');
      setJustMatched(left);
      setTimeout(() => {
        setMatched((m) => (m.includes(left) ? m : [...m, left]));
        setJustMatched(null);
      }, 350);
    } else {
      haptic('error');
      setWrong([`w_${left}`, `s_${right}`]);
      setTimeout(() => setWrong([]), 500);
    }
    setLeft(null);
    setRight(null);
  }, [left, right, haptic]);

  useEffect(() => {
    if (matched.length === ex.pairs.length) {
      const t = setTimeout(onDone, 300);
      return () => clearTimeout(t);
    }
  }, [matched, ex.pairs.length, onDone]);

  const cardState = (id: string, side: 'w' | 's') => {
    if (matched.includes(id)) return 'disabled' as const;
    if (justMatched === id) return 'correct' as const;
    if (wrong.includes(`${side}_${id}`)) return 'wrong' as const;
    return null;
  };

  return (
    <ScrollView contentContainerStyle={styles.pad}>
      <Title kicker="ABBINA">Collega ogni parola alla sua cartolina</Title>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1, gap: 10 }}>
          {words.map((s) => (
            <ChoiceCard key={s.id} selected={left === s.id} state={cardState(s.id, 'w')} onPress={() => setLeft(s.id)} style={{ height: 108 }}>
              <Text style={[styles.handWord, { fontSize: 30, textAlign: 'center' }]}>{s.word}</Text>
            </ChoiceCard>
          ))}
        </View>
        <View style={{ flex: 1, gap: 10 }}>
          {signs.map((s) => (
            <ChoiceCard key={s.id} selected={right === s.id} state={cardState(s.id, 's')} onPress={() => setRight(s.id)} style={{ height: 108 }}>
              <SignView sign={s} size={90} animate={false} />
            </ChoiceCard>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

// ---------------------------------------------------------------- fingerspelling: read (animated like real signing)
function FingerspellPlayer({ word }: { word: string }) {
  const [i, setI] = useState(0);
  const [slow, setSlow] = useState(false);
  const [run, setRun] = useState(0);
  const pop = useRef(new Animated.Value(1)).current;
  const letters = word.split('');

  useEffect(() => {
    setI(0);
    const speed = slow ? 1100 : 650;
    let n = 0;
    const t = setInterval(() => {
      n++;
      if (n > letters.length + 1) {
        clearInterval(t);
        return;
      }
      setI(n);
    }, speed);
    return () => clearInterval(t);
  }, [word, slow, run, letters.length]);

  useEffect(() => {
    pop.setValue(0.85);
    Animated.spring(pop, { toValue: 1, friction: 5, useNativeDriver: true }).start();
  }, [i, pop]);

  const cur = Math.min(i, letters.length - 1);
  const done = i >= letters.length;
  return (
    <View style={styles.player}>
      <Animated.View style={{ transform: [{ scale: pop }], opacity: done ? 0.35 : 1 }}>
        <HandSvg hand={letters[cur]} size={140} />
      </Animated.View>
      <View style={styles.dots}>
        {letters.map((_, k) => (
          <View key={k} style={[styles.dot, k <= cur && !done && { backgroundColor: C.coral }, done && { backgroundColor: C.inkFaint }]} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
        <Pressable hitSlop={8} accessibilityRole="button" style={styles.smallBtn} onPress={() => setRun((r) => r + 1)}>
          <Text style={styles.smallBtnText}>▶ Ripeti</Text>
        </Pressable>
        <Pressable hitSlop={8} accessibilityRole="button" style={[styles.smallBtn, slow && { backgroundColor: C.sunLight }]} onPress={() => setSlow((v) => !v)}>
          <Text style={styles.smallBtnText}>🐢 {slow ? 'Lento' : 'Normale'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function ReadEx({ ex, locked, onChange }: ExProps<'read'>) {
  const [sel, setSel] = useState<string | null>(null);
  return (
    <ScrollView contentContainerStyle={styles.pad}>
      <Title kicker="DATTILOLOGIA">Che parola viene compitata?</Title>
      <FingerspellPlayer word={ex.word} />
      <View style={[styles.grid, { marginTop: 18 }]}>
        {ex.options.map((w) => (
          <ChoiceCard
            key={w}
            selected={sel === w}
            state={choiceState(locked, w === ex.word, sel === w)}
            onPress={() => {
              setSel(w);
              onChange({ correct: w === ex.word, solution: ex.word });
            }}
            style={[styles.gridItem, { height: 66 }]}
          >
            <Text style={[styles.handWord, { fontSize: 28 }]}>{w}</Text>
          </ChoiceCard>
        ))}
      </View>
    </ScrollView>
  );
}

// ---------------------------------------------------------------- fingerspelling: produce
export function SpellEx({ ex, locked, onChange }: ExProps<'spell'>) {
  const [picked, setPicked] = useState<number[]>([]);
  const update = (next: number[]) => {
    setPicked(next);
    const typed = next.map((i) => ex.bank[i]).join('');
    onChange(next.length === ex.word.length ? { correct: typed === ex.word, solution: ex.word } : null);
  };
  return (
    <ScrollView contentContainerStyle={styles.pad}>
      <Title kicker="DATTILOLOGIA">
        Compita <Text style={styles.handWord}>{ex.word}</Text>{'\u00a0'} con le mani
      </Title>
      <Text style={[styles.desc, { marginBottom: 12, color: C.inkSoft }]}>Tocca le forme della mano nell’ordine giusto.</Text>
      <View style={styles.answerLine}>
        {ex.word.split('').map((_, pos) => {
          const bi = picked[pos];
          return (
            <Pressable key={pos} onPress={() => bi !== undefined && !locked && update(picked.filter((_, p) => p !== pos))}>
              <View style={[styles.slot, bi !== undefined && styles.slotFull]}>
                {bi !== undefined ? <HandSvg hand={ex.bank[bi]} size={40} /> : <Text style={styles.slotNum}>{pos + 1}</Text>}
                {locked && bi !== undefined && <Text style={styles.tileLetter}>{ex.bank[bi]}</Text>}
              </View>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.bank}>
        {ex.bank.map((l, i) => {
          const used = picked.includes(i);
          return (
            <Pressable key={i} onPress={() => !used && !locked && picked.length < ex.word.length && update([...picked, i])}>
              <View style={[styles.tile, used && styles.tileUsed]}>{!used && <HandSvg hand={l} size={44} />}</View>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

// ---------------------------------------------------------------- build the sign from its parameters
function MiniBody({ loc }: { loc: Loc }) {
  const p = LOC_POINTS[loc];
  return (
    <Svg width={46} height={46} viewBox="0 0 200 200">
      <Path d="M30 200 Q 30 134 100 130 Q 170 134 170 200 Z" fill={C.indigoLight} stroke={C.ink} strokeWidth={8} />
      <Circle cx={100} cy={66} r={38} fill={C.white} stroke={C.ink} strokeWidth={8} />
      <Circle cx={p.x} cy={Math.min(p.y, 185)} r={22} fill={C.coral} stroke={C.ink} strokeWidth={7} />
    </Svg>
  );
}

export function BuildEx({ ex, locked, onChange }: ExProps<'build'>) {
  const [hand, setHand] = useState<string | null>(null);
  const [loc, setLoc] = useState<Loc | null>(null);
  const [move, setMove] = useState<string | null>(null);
  const s = ex.sign;

  useEffect(() => {
    if (hand && loc && move) {
      onChange({
        correct: hand === s.hand && loc === s.location && move === s.movement,
        solution: `${handLabel(s)} · ${LOC_LABEL[s.location]} · ${MOVE_LABEL[s.movement]}`,
      });
    } else onChange(null);
  }, [hand, loc, move]); // eslint-disable-line react-hooks/exhaustive-deps

  const st = (val: string, picked: string | null, right: string) => choiceState(locked, val === right, picked === val);

  return (
    <ScrollView contentContainerStyle={styles.pad}>
      <Title kicker="COMPONI IL SEGNO">
        Costruisci il segno <Text style={styles.handWord}>{s.word}</Text>
      </Title>
      <Text style={[styles.desc, { color: C.inkSoft, marginBottom: 6 }]}>
        Ogni segno ha una forma della mano, un luogo e un movimento.
      </Text>

      <Text style={styles.step}>1 · Forma della mano</Text>
      <View style={styles.row4}>
        {ex.hands.map((h) => (
          <ChoiceCard key={h} selected={hand === h} state={st(h, hand, s.hand)} onPress={() => setHand(h)} style={styles.cell} pad={2}>
            <HandSvg hand={h} size={50} />
          </ChoiceCard>
        ))}
      </View>

      <Text style={styles.step}>2 · Luogo</Text>
      <View style={styles.row4}>
        {ex.locs.map((l) => (
          <ChoiceCard key={l} selected={loc === l} state={st(l, loc, s.location)} onPress={() => setLoc(l)} style={styles.cell} pad={2}>
            <MiniBody loc={l} />
            <Text style={styles.cellLabel} numberOfLines={2}>{LOC_LABEL[l]}</Text>
          </ChoiceCard>
        ))}
      </View>

      <Text style={styles.step}>3 · Movimento</Text>
      <View style={styles.row4}>
        {ex.moves.map((m) => (
          <ChoiceCard key={m} selected={move === m} state={st(m, move, s.movement)} onPress={() => setMove(m)} style={styles.cell} pad={2}>
            <Text style={styles.moveIcon}>{MOVE_ICON[m]}</Text>
            <Text style={styles.cellLabel} numberOfLines={2}>{MOVE_LABEL[m]}</Text>
          </ChoiceCard>
        ))}
      </View>
      {locked && (
        <View style={{ alignItems: 'center', marginTop: 16 }}>
          <Postcard sign={s} size="sm" style={{ width: 170 }} />
        </View>
      )}
    </ScrollView>
  );
}

// ---------------------------------------------------------------- mirror practice (camera)
export function MirrorEx({ ex, onDone }: ExProps<'mirror'>) {
  const [permission, requestPermission] = useCameraPermissions();
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (permission?.granted) setOn(true);
  }, [permission?.granted]);

  return (
    <ScrollView contentContainerStyle={styles.pad}>
      <Title kicker="ALLO SPECCHIO">
        Ora tocca a te: fai <Text style={styles.handWord}>{ex.sign.word}</Text>
      </Title>
      <View style={styles.mirrorWrap}>
        <View style={styles.cameraBox}>
          {on && permission?.granted ? (
            <CameraView style={StyleSheet.absoluteFill} facing="front" mirror />
          ) : (
            <View style={styles.cameraOff}>
              <CameraIcon size={40} color={C.inkFaint} />
              <Text style={[styles.desc, { textAlign: 'center', color: C.inkSoft }]}>
                Usa la fotocamera come specchio. Nessuna immagine viene salvata.
              </Text>
              <Button3D
                variant="white"
                height={44}
                title={permission && !permission.canAskAgain ? 'Permesso negato' : 'Attiva lo specchio'}
                disabled={!!permission && !permission.granted && !permission.canAskAgain}
                onPress={async () => {
                  const r = await requestPermission();
                  if (r.granted) setOn(true);
                }}
              />
            </View>
          )}
        </View>
        <View style={styles.mirrorRef}>
          <SignView sign={ex.sign} size={96} />
        </View>
      </View>
      <Text style={[styles.desc, { marginTop: 12 }]}>{ex.sign.description}</Text>
      <Button3D title="Fatto, l’ho segnato!" variant="mint" style={{ marginTop: 16 }} onPress={onDone} />
      <Button3D variant="ghost" title={Platform.OS === 'web' ? 'Salta' : 'Non posso farlo ora'} style={{ marginTop: 4 }} onPress={onDone} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // bottom room so the feedback sheet never hides the end of the exercise
  pad: { padding: 18, paddingBottom: 90, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  kicker: { fontFamily: F.heavy, fontSize: 12, color: C.coralText, letterSpacing: 1.5, marginBottom: 2 },
  kickerRight: { fontFamily: F.hand, fontSize: 18, color: C.inkSoft },
  title: { fontFamily: F.display, fontSize: 24, color: C.ink, letterSpacing: -0.4, lineHeight: 30 },
  handWord: { fontFamily: F.hand, fontSize: 32, color: C.coral },
  desc: { fontFamily: F.regular, fontSize: 15, color: C.ink, lineHeight: 21 },
  tryIt: { fontFamily: F.hand, fontSize: 21, color: C.inkSoft, textAlign: 'center', marginTop: 14 },
  mascotRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  optRow: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch', gap: 12, paddingHorizontal: 6 },
  num: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: C.ink, alignItems: 'center', justifyContent: 'center', backgroundColor: C.paper },
  numText: { fontFamily: F.display, color: C.ink, fontSize: 14 },
  optText: { fontFamily: F.heavy, fontSize: 18, color: C.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between' },
  gridItem: { width: '47.5%', height: 160 },
  tfIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: 4, borderWidth: 2, borderColor: C.ink },
  player: {
    alignItems: 'center',
    backgroundColor: C.white,
    borderWidth: 2.5,
    borderColor: C.ink,
    borderRadius: 20,
    paddingVertical: 14,
    boxShadow: `0px 4px 0px ${C.ink}`,
  },
  dots: { flexDirection: 'row', gap: 6, marginTop: 6 },
  dot: { width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: C.ink, backgroundColor: C.white },
  smallBtn: { borderWidth: 2, borderColor: C.ink, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 5, backgroundColor: C.paper },
  smallBtnText: { fontFamily: F.heavy, fontSize: 13, color: C.ink },
  answerLine: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 24, justifyContent: 'center' },
  slot: {
    width: 54,
    height: 66,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: C.inkFaint,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotFull: { borderStyle: 'solid', borderColor: C.ink, backgroundColor: C.white },
  slotNum: { fontFamily: F.hand, fontSize: 22, color: C.inkFaint },
  bank: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  tile: {
    borderWidth: 2.5,
    borderColor: C.ink,
    borderRadius: 12,
    padding: 3,
    backgroundColor: C.white,
    alignItems: 'center',
    minWidth: 54,
    minHeight: 64,
    boxShadow: `0px 3px 0px ${C.ink}`,
  },
  tileUsed: { backgroundColor: C.paperDark, borderColor: C.inkFaint, boxShadow: 'none' },
  tileLetter: { fontFamily: F.heavy, fontSize: 12, color: C.inkSoft },
  step: { fontFamily: F.display, fontSize: 16, color: C.ink, marginTop: 14, marginBottom: 8 },
  row4: { flexDirection: 'row', gap: 8 },
  cell: { flex: 1, height: 104 },
  cellLabel: { fontFamily: F.bold, fontSize: 12, lineHeight: 14, color: C.ink, marginTop: 2, textAlign: 'center' },
  moveIcon: { fontFamily: F.display, fontSize: 28, color: C.coral },
  mirrorWrap: { marginTop: 4 },
  cameraBox: {
    height: 300,
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 2.5,
    borderColor: C.ink,
    backgroundColor: C.paperDark,
  },
  // content stays at the top: the sign drawing sits in the bottom corner
  cameraOff: { flex: 1, alignItems: 'center', gap: 10, padding: 16 },
  mirrorRef: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    backgroundColor: C.white,
    borderWidth: 2,
    borderColor: C.ink,
    borderRadius: 14,
    padding: 2,
  },
});
