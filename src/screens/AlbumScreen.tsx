import React, { useMemo, useState } from 'react';
import { FlatList, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { CATEGORIES, Category, SIGNS, Sign } from '../data/course';
import Postcard from '../components/Postcard';
import StatsBar from '../components/StatsBar';
import { useGame } from '../state/GameContext';
import { C, CATEGORY_STYLE, F } from '../theme';
import { Button3D, PostStamp, StampLabel } from '../components/ui';
import { MirrorEx } from '../exercises/Exercises';
import { MASTERY_LABEL, mastery } from '../logic/srs';

type Filter = Category | 'Tutte' | 'Raccolte';

export default function AlbumScreen() {
  const { state } = useGame();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<Filter>('Tutte');
  const [open, setOpen] = useState<Sign | null>(null);

  const list = useMemo(() => {
    const query = q.trim().toLowerCase();
    return SIGNS.filter((s) => {
      if (cat === 'Raccolte' && !state.learned.includes(s.id)) return false;
      if (cat !== 'Tutte' && cat !== 'Raccolte' && s.category !== cat) return false;
      return !query || s.word.toLowerCase().includes(query);
    });
  }, [q, cat, state.learned]);

  const mastered = state.learned.filter((id) => mastery(state, id) >= 5).length;

  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <StatsBar title="Album" />
      <View style={styles.summary}>
        <View style={styles.sumBox}>
          <Text style={styles.sumVal}>
            {state.learned.length}
            <Text style={styles.sumOf}>/{SIGNS.length}</Text>
          </Text>
          <Text style={styles.sumLabel}>cartoline raccolte</Text>
        </View>
        <View style={[styles.sumBox, { backgroundColor: C.sunLight }]}>
          <Text style={styles.sumVal}>{mastered}</Text>
          <Text style={styles.sumLabel}>padroneggiate</Text>
        </View>
      </View>
      <View style={{ paddingHorizontal: 16 }}>
        <TextInput value={q} onChangeText={setQ} placeholder="Cerca una parola…" placeholderTextColor={C.inkFaint} style={styles.search} />
      </View>
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {(['Tutte', 'Raccolte', ...CATEGORIES] as const).map((c) => {
            const active = cat === c;
            const color = c in CATEGORY_STYLE ? CATEGORY_STYLE[c as Category].color : C.ink;
            return (
              <Pressable key={c} onPress={() => setCat(c)} style={[styles.chip, active && { backgroundColor: color }]}>
                <Text style={[styles.chipText, active && { color: color === C.sun ? C.ink : C.white }]}>{c}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
      <FlatList
        data={list}
        keyExtractor={(s) => s.id}
        numColumns={2}
        contentContainerStyle={{ padding: 14, paddingBottom: 40 }}
        columnWrapperStyle={{ gap: 14 }}
        ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
        ListEmptyComponent={<Text style={styles.empty}>Nessuna cartolina qui, per ora.</Text>}
        renderItem={({ item, index }) => {
          const learned = state.learned.includes(item.id);
          if (!learned) {
            const cs = CATEGORY_STYLE[item.category];
            return (
              <Pressable style={styles.slot} onPress={() => setOpen(item)}>
                <PostStamp size={40} color={cs.light} rotate={index % 2 ? 6 : -6}>
                  <Text style={{ fontSize: 16, opacity: 0.6 }}>{cs.emoji}</Text>
                </PostStamp>
                <Text style={styles.slotWord}>{item.word}</Text>
                <Text style={styles.slotHint}>da raccogliere</Text>
              </Pressable>
            );
          }
          return (
            <Postcard
              sign={item}
              size="sm"
              mastery={mastery(state, item.id)}
              animate={false}
              tilt={index % 3 === 0 ? -1.5 : index % 3 === 1 ? 1 : 0}
              onPress={() => setOpen(item)}
              style={{ flex: 1 }}
            />
          );
        }}
      />
      <SignDetail sign={open} onClose={() => setOpen(null)} />
    </View>
  );
}

function SignDetail({ sign, onClose }: { sign: Sign | null; onClose: () => void }) {
  const { state } = useGame();
  const [mirror, setMirror] = useState(false);
  const close = () => {
    setMirror(false);
    onClose();
  };
  const learned = sign ? state.learned.includes(sign.id) : false;
  const m = sign ? mastery(state, sign.id) : 0;
  const card = sign ? state.srs[sign.id] : undefined;
  return (
    <Modal visible={!!sign} animationType={Platform.OS === 'web' ? 'fade' : 'slide'} onRequestClose={close}>
      <View style={{ flex: 1, backgroundColor: C.paper }}>
        <View style={styles.modalHeader}>
          <Pressable onPress={close} hitSlop={12} style={styles.closeBtn}>
            <Text style={{ fontSize: 18, color: C.ink, fontFamily: F.heavy }}>✕</Text>
          </Pressable>
          <Text style={styles.modalTitle}>{sign?.word}</Text>
        </View>
        {sign && mirror ? (
          <MirrorEx ex={{ key: 'album', kind: 'mirror', sign }} locked={false} onChange={() => {}} onDone={() => setMirror(false)} />
        ) : sign ? (
          <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 40, maxWidth: 520, alignSelf: 'center', width: '100%' }}>
            {!learned && <StampLabel text="NON ANCORA RACCOLTA" color={C.inkSoft} rotate={-3} />}
            <Postcard sign={sign} size="lg" flippable mastery={learned ? m : undefined} style={{ marginTop: 12 }} />
            {learned && (
              <View style={styles.masteryBox}>
                <Text style={styles.masteryLabel}>{MASTERY_LABEL[m]}</Text>
                <Text style={styles.masteryText}>
                  {card ? `Indovinata ${card.correct} volte su ${card.seen}. ` : ''}
                  {m >= 5 ? 'La conosci benissimo!' : 'Ripassala nei prossimi giorni per farla salire di livello.'}
                </Text>
              </View>
            )}
            <Button3D title="Esercitati allo specchio" variant="indigo" style={{ marginTop: 18 }} onPress={() => setMirror(true)} />
          </ScrollView>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  summary: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, marginBottom: 10 },
  sumBox: { flex: 1, backgroundColor: C.indigoLight, borderWidth: 2.5, borderColor: C.ink, borderRadius: 18, padding: 10, boxShadow: `0px 3px 0px ${C.ink}` },
  sumVal: { fontFamily: F.display, fontSize: 26, color: C.ink },
  sumOf: { fontFamily: F.bold, fontSize: 15, color: C.inkSoft },
  sumLabel: { fontFamily: F.hand, fontSize: 18, color: C.ink },
  search: {
    borderWidth: 2.5,
    borderColor: C.ink,
    borderRadius: 16,
    padding: 12,
    fontFamily: F.bold,
    fontSize: 16,
    color: C.ink,
    backgroundColor: C.white,
  },
  chips: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  chip: { borderWidth: 2, borderColor: C.ink, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 6, backgroundColor: C.white },
  chipText: { fontFamily: F.heavy, fontSize: 14, color: C.ink },
  slot: {
    flex: 1,
    minHeight: 190,
    borderWidth: 2.5,
    borderStyle: 'dashed',
    borderColor: C.inkFaint,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: 10,
  },
  slotWord: { fontFamily: F.hand, fontSize: 26, color: C.inkSoft },
  slotHint: { fontFamily: F.bold, fontSize: 11, color: C.inkFaint, letterSpacing: 0.5 },
  empty: { fontFamily: F.hand, fontSize: 22, color: C.inkSoft, textAlign: 'center', marginTop: 40 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, paddingTop: 50, borderBottomWidth: 2.5, borderBottomColor: C.ink },
  modalTitle: { fontFamily: F.display, fontSize: 24, color: C.ink },
  closeBtn: { width: 38, height: 38, borderRadius: 19, borderWidth: 2, borderColor: C.ink, alignItems: 'center', justifyContent: 'center', backgroundColor: C.white },
  masteryBox: { marginTop: 18, backgroundColor: C.white, borderWidth: 2.5, borderColor: C.ink, borderRadius: 16, padding: 14 },
  masteryLabel: { fontFamily: F.display, fontSize: 18, color: C.coral },
  masteryText: { fontFamily: F.regular, fontSize: 14, color: C.ink, marginTop: 4, lineHeight: 20 },
});
