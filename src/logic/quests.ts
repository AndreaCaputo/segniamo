import type { DailyStats, GameState } from '../state/types';
import { dayKey } from '../utils/date';

export interface Quest {
  id: string;
  title: string;
  emoji: string;
  goal: number;
  reward: number;
  value: (d: DailyStats) => number;
}

const POOL = (s: GameState): Quest[] => [
  { id: 'xp', title: `Guadagna ${s.dailyGoal} PE`, emoji: '⚡', goal: s.dailyGoal, reward: 25, value: (d) => d.xp },
  { id: 'lessons', title: 'Completa 2 lezioni', emoji: '📮', goal: 2, reward: 30, value: (d) => d.lessons },
  { id: 'combo', title: 'Fai 8 risposte giuste di fila', emoji: '🔥', goal: 8, reward: 30, value: (d) => d.bestCombo },
  { id: 'review', title: 'Ripassa 6 segni già imparati', emoji: '🔁', goal: 6, reward: 25, value: (d) => d.reviewed },
  { id: 'lightning', title: 'Gioca una sfida lampo', emoji: '⏱️', goal: 1, reward: 20, value: (d) => d.lightning },
  { id: 'perfect', title: 'Completa una lezione senza errori', emoji: '💎', goal: 1, reward: 35, value: (d) => d.perfect },
];

function hash(str: string) {
  let h = 7;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

/** Three quests per day, always including the XP goal. */
export function questsFor(s: GameState, day = dayKey()): Quest[] {
  const pool = POOL(s);
  const others = pool.slice(1);
  const h = hash(day);
  const a = others[h % others.length];
  const rest = others.filter((q) => q !== a);
  const b = rest[(h >>> 4) % rest.length];
  return [pool[0], a, b];
}

export function currentDaily(s: GameState): DailyStats {
  const today = dayKey();
  return s.daily.day === today ? s.daily : { ...s.daily, day: today, xp: 0, lessons: 0, bestCombo: 0, reviewed: 0, lightning: 0, perfect: 0, claimed: [] };
}
