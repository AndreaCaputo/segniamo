import type { GameState } from '../state/types';
import { addDays, dayKey } from '../utils/date';
import { currentDaily } from './quests';
import { C } from '../theme';

export interface Milestone {
  days: number;
  reward: number; // francobolli
  freeze?: number; // free streak freezes
  title: string;
}

/** Streak milestones: each one is rewarded once per streak run. */
export const MILESTONES: Milestone[] = [
  { days: 3, reward: 20, title: 'Prima scintilla' },
  { days: 7, reward: 50, freeze: 1, title: 'Una settimana!' },
  { days: 14, reward: 100, title: 'Due settimane' },
  { days: 30, reward: 200, freeze: 1, title: 'Un mese di segni' },
  { days: 50, reward: 300, title: 'Cinquanta!' },
  { days: 100, reward: 500, freeze: 2, title: 'Cento giorni' },
  { days: 200, reward: 800, title: 'Inarrestabile' },
  { days: 365, reward: 1500, freeze: 2, title: 'Un anno intero' },
];

export const DAILY_GOAL_REWARD = 15;

export function nextMilestone(streak: number): Milestone | undefined {
  return MILESTONES.find((m) => m.days > streak);
}

/** Milestone reached exactly at this streak and not yet rewarded. */
export function milestoneAt(s: GameState, streak: number): Milestone | undefined {
  return MILESTONES.find((m) => m.days === streak && !s.streakRewards.includes(m.days));
}

/** Streak value after an activity today (without changing state). */
export function streakAfterActivity(s: GameState, today = dayKey()): number {
  if (s.lastActive === today) return s.streak;
  return s.lastActive === addDays(today, -1) ? s.streak + 1 : 1;
}

export function activeToday(s: GameState) {
  return s.lastActive === dayKey();
}

/** True when this activity makes the daily XP goal cross the line. */
export function reachesGoal(s: GameState, xp: number) {
  const d = currentDaily(s);
  const todayXp = s.xpByDay[dayKey()] ?? 0;
  return !d.goalReached && todayXp < s.dailyGoal && todayXp + xp >= s.dailyGoal;
}

/** The flame gets hotter the longer the streak. */
export function flameColor(streak: number) {
  if (streak >= 100) return C.plum;
  if (streak >= 30) return C.indigo;
  if (streak >= 7) return C.coral;
  return C.orange;
}

export function streakMessage(s: GameState): string {
  const today = activeToday(s);
  if (s.streak === 0) return 'Fai una lezione oggi per accendere la tua serie.';
  if (today) return 'Fatto per oggi! Torna domani per allungare la serie.';
  return `Fai almeno una lezione entro mezzanotte per non perdere i tuoi ${s.streak} ${s.streak === 1 ? 'giorno' : 'giorni'}.`;
}
