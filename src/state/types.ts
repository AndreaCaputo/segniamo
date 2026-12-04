/** Spaced-repetition record for one sign (Leitner boxes 0..5). */
export interface SrsCard {
  box: number;
  due: string; // dayKey when the sign should be reviewed again
  seen: number;
  correct: number;
}

/** Counters for the current day, used by daily quests. */
export interface DailyStats {
  day: string;
  xp: number;
  lessons: number;
  bestCombo: number;
  reviewed: number;
  lightning: number;
  perfect: number;
  claimed: string[];
  goalReached?: boolean;
}

export interface GameState {
  version: number;
  onboarded: boolean;
  name: string;
  dailyGoal: number;
  xp: number;
  xpByDay: Record<string, number>;
  streak: number;
  longestStreak: number;
  lastActive: string | null;
  streakFreezes: number;
  /** "francobolli": the in-app currency (field kept as `gems` for saved data). */
  gems: number;
  completed: Record<string, number>;
  openedChests: string[];
  learned: string[];
  mistakes: Record<string, number>;
  srs: Record<string, SrsCard>;
  daily: DailyStats;
  lightningBest: number;
  perfectLessons: number;
  lessonsDone: number;
  doubleXpUntil: number;
  haptics: boolean;
  skinTone: number;
  /** days saved by a streak freeze */
  frozenDays: string[];
  /** streak milestones already rewarded in the current streak */
  streakRewards: number[];
  reminders: { enabled: boolean; hour: number };
}

export const FREEZE_COST = 200;
export const DOUBLE_XP_COST = 100;
export const MAX_FREEZES = 2;

export const emptyDaily = (day: string): DailyStats => ({
  day,
  xp: 0,
  lessons: 0,
  bestCombo: 0,
  reviewed: 0,
  lightning: 0,
  perfect: 0,
  claimed: [],
});

export const initialState: GameState = {
  version: 2,
  onboarded: false,
  name: '',
  dailyGoal: 20,
  xp: 0,
  xpByDay: {},
  streak: 0,
  longestStreak: 0,
  lastActive: null,
  streakFreezes: 0,
  gems: 300,
  completed: {},
  openedChests: [],
  learned: [],
  mistakes: {},
  srs: {},
  daily: emptyDaily(''),
  lightningBest: 0,
  perfectLessons: 0,
  lessonsDone: 0,
  doubleXpUntil: 0,
  haptics: true,
  skinTone: 0,
  frozenDays: [],
  streakRewards: [],
  reminders: { enabled: false, hour: 19 },
};
