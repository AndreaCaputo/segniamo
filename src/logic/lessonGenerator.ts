import { LessonDef, Loc, Move, SIGNS, SIGN_BY_ID, Sign, UNITS } from '../data/course';
import { HANDS } from '../data/hands';
import type { GameState } from '../state/types';
import { dueSigns } from './srs';

export type Exercise =
  | { key: string; kind: 'intro'; sign: Sign }
  | { key: string; kind: 'recognize'; sign: Sign; options: Sign[] }
  | { key: string; kind: 'produce'; sign: Sign; options: Sign[] }
  | { key: string; kind: 'truefalse'; sign: Sign; shown: Sign; answer: boolean }
  | { key: string; kind: 'match'; pairs: Sign[] }
  | { key: string; kind: 'spell'; word: string; bank: string[] }
  | { key: string; kind: 'read'; word: string; options: string[] }
  | { key: string; kind: 'mirror'; sign: Sign }
  | { key: string; kind: 'build'; sign: Sign; hands: string[]; locs: Loc[]; moves: Move[] };

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

let counter = 0;
const k = (p: string) => `${p}_${counter++}`;

/** Signs drawn identically (e.g. O and 0, V and 2) can't be told apart, so never offer one as a wrong answer for the other. */
export const looks = (s: Sign) => JSON.stringify([HANDS[s.hand], HANDS[s.hand2 ?? s.hand], !!s.twoHands, s.location, s.movement]);
const differs = (a: Sign, b: Sign) => a.id !== b.id && looks(a) !== looks(b);

function distractors(target: Sign, pool: Sign[], n: number): Sign[] {
  const sameCat = shuffle(pool.filter((s) => differs(s, target) && s.category === target.category));
  const other = shuffle(SIGNS.filter((s) => differs(s, target) && s.category === target.category && !sameCat.includes(s)));
  const any = shuffle(SIGNS.filter((s) => differs(s, target) && s.category !== target.category));
  return [...sameCat, ...other, ...any].slice(0, n);
}

function recognize(sign: Sign, pool: Sign[]): Exercise {
  return { key: k('rec'), kind: 'recognize', sign, options: shuffle([sign, ...distractors(sign, pool, 3)]) };
}
function produce(sign: Sign, pool: Sign[]): Exercise {
  return { key: k('pro'), kind: 'produce', sign, options: shuffle([sign, ...distractors(sign, pool, 3)]) };
}
function trueFalse(sign: Sign, pool: Sign[]): Exercise {
  const answer = Math.random() < 0.5;
  const shown = answer ? sign : distractors(sign, pool, 1)[0];
  return { key: k('tf'), kind: 'truefalse', sign, shown, answer };
}
function match(pool: Sign[], must: Sign[] = []): Exercise {
  const pairs: Sign[] = [];
  const add = (s: Sign) => pairs.length < 4 && pairs.every((p) => differs(p, s)) && pairs.push(s);
  must.forEach(add);
  shuffle(pool.filter((s) => !must.includes(s))).forEach(add);
  // ensure 4 pairs when the pool is small
  if (pairs.length < 4) shuffle(SIGNS.filter((s) => s.category === (pairs[0]?.category ?? 'Alfabeto'))).forEach(add);
  return { key: k('match'), kind: 'match', pairs: shuffle(pairs) };
}
function mirror(sign: Sign): Exercise {
  return { key: k('mir'), kind: 'mirror', sign };
}

const ALL_HANDS = ['open', 'flat', 'point', 'fist', 'bunch', 'claw', 'two', 'C', 'O', 'X', 'U', 'thumbUp', 'flatSide'];
const ALL_LOCS: Loc[] = ['neutro', 'fronte', 'tempia', 'occhi', 'bocca', 'mento', 'guancia', 'orecchio', 'petto', 'spalla'];
const ALL_MOVES: Move[] = ['fermo', 'avanti', 'su', 'giu', 'lato', 'oscilla', 'cerchio', 'tocco', 'arco'];

/** Build the sign from its three parameters: handshape, location, movement. */
function build(sign: Sign): Exercise {
  const opts = <T,>(correct: T, all: T[]) => shuffle([correct, ...shuffle(all.filter((x) => x !== correct)).slice(0, 3)]);
  return {
    key: k('build'),
    kind: 'build',
    sign,
    hands: opts(sign.hand, ALL_HANDS),
    locs: opts(sign.location, ALL_LOCS),
    moves: opts(sign.movement, ALL_MOVES),
  };
}

const isWord = (s: Sign) => s.category !== 'Alfabeto' && s.category !== 'Numeri';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

function spell(word: string): Exercise {
  const letters = word.split('');
  // bank tiles show only the drawn hand: skip letters drawn like one in the word (I/J)
  const shapes = new Set(letters.map((l) => JSON.stringify(HANDS[l])));
  const extra: string[] = [];
  for (const l of shuffle(ALPHABET)) {
    const shape = JSON.stringify(HANDS[l]);
    if (extra.length >= Math.max(3, 8 - letters.length) || shapes.has(shape)) continue;
    shapes.add(shape);
    extra.push(l);
  }
  return { key: k('spell'), kind: 'spell', word, bank: shuffle([...letters, ...extra]) };
}

function read(word: string, all: string[]): Exercise {
  const others = shuffle(all.filter((w) => w !== word)).slice(0, 3);
  return { key: k('read'), kind: 'read', word, options: shuffle([word, ...others]) };
}

function learnedPool(state: GameState): Sign[] {
  return state.learned.map((id) => SIGN_BY_ID[id]).filter(Boolean);
}

export function buildLesson(lesson: LessonDef, state: GameState): Exercise[] {
  const learned = learnedPool(state);

  if (lesson.kind === 'spell') {
    const words = shuffle(lesson.words ?? []).slice(0, 5);
    const all = lesson.words ?? [];
    const ex: Exercise[] = [];
    words.forEach((w, i) => {
      ex.push(read(w, all));
      if (i < 4) ex.push(spell(w));
    });
    return ex;
  }

  const target = lesson.signs.map((id) => SIGN_BY_ID[id]).filter(Boolean);
  const pool = Array.from(new Set([...target, ...learned]));

  if (lesson.kind === 'review') {
    return reviewSet(target, pool, 12);
  }

  // regular lesson: introduce new signs one by one
  const ex: Exercise[] = [];
  target.forEach((s, i) => {
    ex.push({ key: k('intro'), kind: 'intro', sign: s });
    ex.push(recognize(s, pool));
    if (i > 0) ex.push(produce(target[i - 1], pool));
  });
  ex.push(produce(target[target.length - 1], pool));
  ex.push(match(pool, target));
  shuffle(target).forEach((s, i) => ex.push(i % 2 === 0 ? trueFalse(s, pool) : recognize(s, pool)));
  const words = target.filter(isWord);
  if (words.length) ex.push(build(pick(words)));
  ex.push(mirror(pick(target)));
  ex.push(produce(pick(target), pool));
  return ex;
}

function reviewSet(target: Sign[], pool: Sign[], n: number): Exercise[] {
  const ex: Exercise[] = [match(target.length >= 4 ? target : pool, shuffle(target).slice(0, 4))];
  const order = shuffle(target);
  for (let i = 0; ex.length < n - 1; i++) {
    const s = order[i % order.length];
    const r = i % 4;
    ex.push(r === 0 ? recognize(s, pool) : r === 1 ? produce(s, pool) : r === 2 ? trueFalse(s, pool) : isWord(s) ? build(s) : recognize(s, pool));
  }
  // always practise the three parameters at least once when word signs are present
  const words = target.filter(isWord);
  if (words.length && !ex.some((e) => e.kind === 'build')) ex.splice(2, 0, build(pick(words)));
  ex.push(match(target.length >= 4 ? shuffle(target) : pool));
  return ex;
}

/** Review session: signs due for spaced repetition first, then past mistakes. */
export function buildPractice(state: GameState): Exercise[] {
  let learned = learnedPool(state);
  if (learned.length < 4) learned = UNITS[0].lessons[0].signs.concat(UNITS[0].lessons[1].signs).map((id) => SIGN_BY_ID[id]);
  const due = dueSigns(state).map((id) => SIGN_BY_ID[id]).filter(Boolean);
  const weighted = learned.flatMap((s) => Array(1 + Math.min(4, state.mistakes[s.id] ?? 0)).fill(s) as Sign[]);
  const chosen: Sign[] = shuffle(due).slice(0, 8);
  for (const s of shuffle(weighted)) {
    if (chosen.length >= 8) break;
    if (!chosen.includes(s)) chosen.push(s);
  }
  return reviewSet(chosen, learned, 10);
}

/** One quick question for the lightning challenge. */
export function lightningQuestion(pool: Sign[]): Exercise {
  const s = pick(pool);
  return Math.random() < 0.7 ? recognize(s, pool) : trueFalse(s, pool);
}

export function learnedOrStarter(state: GameState): Sign[] {
  const l = learnedPool(state);
  return l.length >= 4 ? l : SIGNS.filter((s) => s.category === 'Alfabeto').slice(0, 9);
}

export function lessonXp(lesson: LessonDef | null, perfect: boolean, double: boolean): number {
  const base = !lesson ? 10 : lesson.kind === 'lesson' ? 10 : 15;
  return (base + (perfect ? 5 : 0)) * (double ? 2 : 1);
}

/** Identifies the sign ids an exercise tests (used to track mistakes). */
export function signsOf(e: Exercise): string[] {
  switch (e.kind) {
    case 'match':
      return e.pairs.map((p) => p.id);
    case 'spell':
    case 'read':
      return e.word.split('').map((c) => `L_${c}`);
    case 'build':
      return [e.sign.id];
    default:
      return [e.sign.id];
  }
}
