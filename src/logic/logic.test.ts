// Game rules that decide rewards and progress. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reducer } from '../state/reducer';
import { GameState, initialState } from '../state/types';
import { addDays, dayKey } from '../utils/date';
import { currentDaily } from './quests';
import { buildLesson, buildPractice, looks } from './lessonGenerator';
import { ALL_LESSONS, SIGNS, Sign } from '../data/course';
import { HANDS } from '../data/hands';

const today = dayKey();
const ago = (n: number) => addDays(today, -n);
const finish = (s: GameState, xp = 10) =>
  reducer(s, { type: 'finish', lessonId: null, xp, perfect: false, learned: [], reviews: [], bestCombo: 0 });
const player = (p: Partial<GameState>): GameState => ({ ...initialState, onboarded: true, ...p });

test('daily stats start over on a new day', () => {
  const s = player({ daily: { ...initialState.daily, day: ago(1), xp: 50, goalReached: true, claimed: ['xp'] } });
  const d = currentDaily(s);
  assert.equal(d.goalReached, undefined);
  assert.equal(d.xp, 0);
  assert.deepEqual(d.claimed, []);
});

test('daily goal pays once per day, and again the next day', () => {
  let s = player({ dailyGoal: 20, gems: 0 });
  s = finish(s, 20);
  const afterFirst = s.gems;
  s = finish(s, 20);
  assert.equal(s.gems - afterFirst, 5, 'second lesson: only the lesson reward');
  s = { ...s, lastActive: ago(1), daily: { ...s.daily, day: ago(1) }, xpByDay: {} };
  const before = s.gems;
  s = finish(s, 20);
  assert.equal(s.gems - before, 5 + 15, 'new day: lesson + daily goal reward');
});

test('streak freezes cover missed days on load', () => {
  const s = reducer(initialState, { type: 'load', state: player({ streak: 5, lastActive: ago(3), streakFreezes: 2 }) });
  assert.equal(s.streak, 5);
  assert.equal(s.streakFreezes, 0);
  assert.equal(finish(s).streak, 6);
});

test('streak freezes also apply when the app stayed open across days', () => {
  const s = finish(player({ streak: 5, lastActive: ago(3), streakFreezes: 2 }));
  assert.equal(s.streak, 6);
  assert.equal(s.streakFreezes, 0);
});

test('streak breaks without enough freezes', () => {
  const loaded = reducer(initialState, { type: 'load', state: player({ streak: 5, lastActive: ago(3), streakFreezes: 1 }) });
  assert.equal(loaded.streak, 0);
  assert.equal(finish(loaded).streak, 1);
});

test('a streak milestone is rewarded once per run', () => {
  let s = player({ streak: 2, lastActive: ago(1), gems: 0, dailyGoal: 999 });
  s = finish(s);
  assert.equal(s.streak, 3);
  assert.deepEqual(s.streakRewards, [3]);
  const gems = s.gems;
  s = finish(s);
  assert.equal(s.gems - gems, 5, 'same day again: no second milestone');
});

test('no exercise offers two signs that are drawn the same', () => {
  const look = (s: Sign) => JSON.stringify([s.hand, s.hand2 ?? null, !!s.twoHands, s.location, s.movement]);
  const everything = player({ learned: SIGNS.map((s) => s.id) });
  for (let run = 0; run < 100; run++) {
    const lessons = ALL_LESSONS.filter((l) => l.kind !== 'chest');
    for (const e of [...lessons.flatMap((l) => buildLesson(l, everything)), ...buildPractice(everything)]) {
      const group =
        e.kind === 'recognize' || e.kind === 'produce' ? e.options : e.kind === 'match' ? e.pairs : e.kind === 'truefalse' && !e.answer ? [e.sign, e.shown] : null;
      if (group) assert.equal(new Set(group.map(look)).size, group.length, `${e.kind}: ${group.map((s) => s.id)}`);
      if (e.kind === 'match') assert.equal(e.pairs.length, 4);
      if (e.kind === 'spell') {
        const byShape = new Map<string, string>();
        for (const l of e.bank) {
          const k = JSON.stringify(HANDS[l]);
          assert.ok(!byShape.has(k) || byShape.get(k) === l, `spell ${e.word}: ${e.bank}`);
          byShape.set(k, l);
        }
      }
    }
  }
});

test('with every sign learned, no exercise offers two identical drawings', () => {
  const s = player({ learned: SIGNS.map((x) => x.id) });
  const v = SIGNS.find((x) => x.id === 'L_V') as Sign;
  const two = SIGNS.find((x) => x.id === 'n2') as Sign;
  assert.equal(looks(v), looks(two), 'V and 2 share the same drawing');
  for (let i = 0; i < 150; i++) {
    for (const ex of [...buildPractice(s), ...ALL_LESSONS.filter((l) => l.kind !== 'chest').flatMap((l) => buildLesson(l, s))]) {
      const shown: Sign[] =
        ex.kind === 'match' ? ex.pairs : ex.kind === 'recognize' || ex.kind === 'produce' ? ex.options : ex.kind === 'truefalse' && !ex.answer ? [ex.sign, ex.shown] : [];
      assert.equal(new Set(shown.map(looks)).size, shown.length, `${ex.kind}: ${shown.map((x) => x.word)}`);
      if (ex.kind === 'match') assert.equal(ex.pairs.length, 4);
    }
  }
});
