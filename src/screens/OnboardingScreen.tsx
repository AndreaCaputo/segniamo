import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import Mascot from '../components/Mascot';
import Postcard from '../components/Postcard';
import { Bubble, Button3D, ChoiceCard, ProgressBar } from '../components/ui';
import { HandSvg } from '../components/Hand';
import { useGame } from '../state/GameContext';
import { SIGN_BY_ID } from '../data/course';
import { C, F, SKIN_TONES } from '../theme';
import { useBack } from '../utils/useBack';

const REASONS = [
  { e: '👨‍👩‍👧', t: 'Parlare con famiglia e amici' },
  { e: '💼', t: 'Per lavoro' },
  { e: '🎓', t: 'Per la scuola o l’università' },
  { e: '🤝', t: 'Avvicinarmi alla comunità sorda' },
  { e: '✨', t: 'Per curiosità' },
];

const GOALS = [
  { xp: 10, t: 'Passeggiata', d: '5 min al giorno' },
  { xp: 20, t: 'Gita', d: '10 min al giorno' },
  { xp: 30, t: 'Viaggio', d: '15 min al giorno' },
  { xp: 50, t: 'Giro del mondo', d: '20 min al giorno' },
];

const STEPS = 5;

export default function OnboardingScreen() {
  const { state, dispatch } = useGame();
  const { height } = useWindowDimensions();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [reason, setReason] = useState<number | null>(null);
  const [goal, setGoal] = useState(20);
  useBack(() => {
    if (step === 0) return false;
    setStep(step - 1);
    return true;
  });

  if (step === 0) {
    return (
      <View style={styles.wrap}>
        <View style={styles.center}>
          <View style={styles.fan}>
            {['L_L', 'L_I', 'L_S'].map((id, i) => (
              <Postcard key={id} sign={SIGN_BY_ID[id]} size="sm" tilt={(i - 1) * 9} animate={false} style={{ width: 112, marginHorizontal: -14, marginTop: i === 1 ? 0 : 16, zIndex: i === 1 ? 2 : 1 }} />
            ))}
          </View>
          <Text style={styles.logo}>segniamo</Text>
          <Text style={styles.tag}>Colleziona cartoline, impara la Lingua dei Segni Italiana.</Text>
        </View>
        {/* on short screens it would cover the tagline */}
        {height >= 700 && (
          <View style={styles.mascotCorner} pointerEvents="none">
            <Mascot size={110} mood="wave" />
          </View>
        )}
        <Button3D title="Iniziamo il viaggio" variant="coral" onPress={() => setStep(1)} />
      </View>
    );
  }

  const canNext = step === 1 ? name.trim().length > 0 : step === 2 ? reason !== null : true;
  const bubble = [
    '',
    'Ciao! Sono Gesto, una mano che parla. Come ti chiami?',
    `Piacere, ${name.trim()}! Perché vuoi imparare la LIS?`,
    'Che ritmo vuoi tenere ogni giorno?',
    'Di che colore vuoi le mani nei disegni?',
    'Pronti! Ogni segno che impari diventa una cartolina nel tuo album.',
  ][step];

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.wrap}>
        <View style={styles.top}>
          <Pressable onPress={() => setStep(step - 1)} hitSlop={12} accessibilityRole="button" accessibilityLabel="Indietro" style={styles.back}>
            <Text style={styles.backText}>‹</Text>
          </Pressable>
          <ProgressBar progress={step / STEPS} />
        </View>
        <ScrollView contentContainerStyle={{ paddingVertical: 18 }} keyboardShouldPersistTaps="handled">
          <View style={styles.mascotRow}>
            <Mascot size={step === STEPS ? 130 : 90} mood={step === STEPS ? 'cheer' : step === 4 ? 'think' : 'happy'} />
            <Bubble style={{ flex: 1 }}>
              <Text style={styles.bubbleText}>{bubble}</Text>
            </Bubble>
          </View>

          {step === 1 && (
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Il tuo nome"
              placeholderTextColor={C.inkSoft}
              accessibilityLabel="Il tuo nome"
              style={styles.input}
              autoFocus
              maxLength={20}
              returnKeyType="next"
              onSubmitEditing={() => canNext && setStep(2)}
            />
          )}

          {step === 2 && (
            <View style={{ gap: 10, marginTop: 18 }}>
              {REASONS.map((r, i) => (
                <ChoiceCard key={i} selected={reason === i} onPress={() => setReason(i)} style={{ height: 60 }}>
                  <View style={styles.row}>
                    <Text style={{ fontSize: 24 }}>{r.e}</Text>
                    <Text style={styles.opt}>{r.t}</Text>
                  </View>
                </ChoiceCard>
              ))}
            </View>
          )}

          {step === 3 && (
            <View style={{ gap: 10, marginTop: 18 }}>
              {GOALS.map((g) => (
                <ChoiceCard key={g.xp} selected={goal === g.xp} onPress={() => setGoal(g.xp)} style={{ height: 62 }}>
                  <View style={styles.row}>
                    <Text style={[styles.opt, { flex: 1 }]}>{g.t}</Text>
                    <Text style={styles.goalD}>{g.d}</Text>
                  </View>
                </ChoiceCard>
              ))}
            </View>
          )}

          {step === 4 && (
            <View style={styles.tones}>
              {SKIN_TONES.map((t, i) => (
                <ChoiceCard key={i} selected={state.skinTone === i} onPress={() => dispatch({ type: 'settings', patch: { skinTone: i } })} style={{ width: '47%', height: 130 }}>
                  <View style={{ opacity: 1 }}>
                    <ToneHand tone={i} />
                  </View>
                  <View style={[styles.toneDot, { backgroundColor: t.fill }]} />
                </ChoiceCard>
              ))}
            </View>
          )}

          {step === STEPS && (
            <View style={styles.preview}>
              {['L_A', 'L_B', 'L_C'].map((id, i) => (
                <Postcard key={id} sign={SIGN_BY_ID[id]} size="sm" tilt={(i - 1) * 6} animate={false} style={{ flex: 1, maxWidth: 106 }} />
              ))}
            </View>
          )}
        </ScrollView>
        <Button3D
          title={step === STEPS ? 'Prima tappa: l’alfabeto' : 'Continua'}
          variant={step === STEPS ? 'coral' : 'indigo'}
          disabled={!canNext}
          onPress={() => (step === STEPS ? dispatch({ type: 'onboard', name: name.trim(), goal }) : setStep(step + 1))}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

/** Shows the open hand; the selected tone applies globally once chosen. */
function ToneHand({ tone }: { tone: number }) {
  const { state } = useGame();
  return (
    <View style={{ opacity: state.skinTone === tone ? 1 : 0.85 }}>
      <HandSvg hand="open" size={70} tone={tone} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: 20, backgroundColor: C.paper },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  fan: { flexDirection: 'row', justifyContent: 'center', marginBottom: 26 },
  logo: { fontFamily: F.display, fontSize: 52, color: C.ink, letterSpacing: -2 },
  tag: { fontFamily: F.hand, fontSize: 26, color: C.coral, textAlign: 'center', marginTop: 4, paddingHorizontal: 20, lineHeight: 30 },
  mascotCorner: { position: 'absolute', left: 8, bottom: 84 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  back: { width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: C.ink, alignItems: 'center', justifyContent: 'center', backgroundColor: C.white },
  backText: { fontSize: 26, color: C.ink, fontFamily: F.heavy, lineHeight: 28 },
  mascotRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  bubbleText: { fontFamily: F.bold, fontSize: 17, color: C.ink, lineHeight: 23 },
  input: {
    marginTop: 26,
    borderWidth: 2.5,
    borderColor: C.ink,
    borderRadius: 16,
    padding: 14,
    fontSize: 20,
    fontFamily: F.bold,
    color: C.ink,
    backgroundColor: C.white,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, alignSelf: 'stretch', paddingHorizontal: 8 },
  opt: { fontFamily: F.heavy, fontSize: 16, color: C.ink },
  goalD: { fontFamily: F.hand, fontSize: 19, color: C.inkSoft },
  tones: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 18, justifyContent: 'space-between' },
  toneDot: { position: 'absolute', top: 8, right: 8, width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: C.ink },
  preview: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 30, paddingHorizontal: 12 },
});
