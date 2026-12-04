import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { DOUBLE_XP_COST, DailyStats, FREEZE_COST, GameState, MAX_FREEZES, initialState } from './types';
import { addDays, dayKey, daysBetween } from '../utils/date';
import { reviewCard } from '../logic/srs';
import { currentDaily } from '../logic/quests';
import { DAILY_GOAL_REWARD, milestoneAt } from '../logic/streak';
import { syncReminders } from '../logic/reminders';

const STORAGE_KEY = 'segniamo_state_v1';

export interface Review {
  id: string;
  correct: boolean;
}

type Action =
  | { type: 'load'; state: GameState }
  | { type: 'tick'; now: number }
  | { type: 'onboard'; name: string; goal: number }
  | {
      type: 'finish';
      lessonId: string | null;
      xp: number;
      perfect: boolean;
      learned: string[];
      reviews: Review[];
      bestCombo: number;
    }
  | { type: 'lightning'; score: number; xp: number; reviews: Review[] }
  | { type: 'claimQuest'; id: string; reward: number }
  | { type: 'buyFreeze' }
  | { type: 'buyDouble'; now: number }
  | { type: 'chest'; id: string; gems: number }
  | { type: 'settings'; patch: Partial<Pick<GameState, 'name' | 'dailyGoal' | 'haptics' | 'skinTone' | 'reminders'>> }
  | { type: 'reset' };

/** Breaks or protects (with streak freezes) the streak when days were missed. */
function checkStreak(s: GameState): GameState {
  if (!s.lastActive || s.streak === 0) return s;
  const today = dayKey();
  const gap = daysBetween(s.lastActive, today);
  if (gap <= 1) return s;
  const missed = gap - 1;
  if (s.streakFreezes >= missed) {
    const saved = Array.from({ length: missed }, (_, i) => addDays(s.lastActive as string, i + 1));
    return {
      ...s,
      streakFreezes: s.streakFreezes - missed,
      lastActive: addDays(today, -1),
      frozenDays: [...(s.frozenDays ?? []), ...saved].slice(-60),
    };
  }
  return { ...s, streak: 0, streakRewards: [] };
}

/** Applies XP, streak, SRS reviews and daily counters shared by lessons and challenges. */
function applyActivity(s: GameState, xp: number, reviews: Review[], daily: Partial<DailyStats>): GameState {
  const today = dayKey();
  let streak = s.streak;
  if (s.lastActive !== today) {
    const gap = s.lastActive ? daysBetween(s.lastActive, today) : 99;
    streak = gap === 1 ? s.streak + 1 : 1;
  }
  const srs = { ...s.srs };
  const mistakes = { ...s.mistakes };
  let reviewed = 0;
  reviews.forEach(({ id, correct }) => {
    if (s.learned.includes(id)) reviewed++;
    srs[id] = reviewCard(srs[id], correct, today);
    if (!correct) mistakes[id] = (mistakes[id] ?? 0) + 1;
    else if (mistakes[id]) mistakes[id] = Math.max(0, mistakes[id] - 1);
  });
  const d = currentDaily(s);
  // daily goal reward (once per day)
  const todayXp = (s.xpByDay[today] ?? 0) + xp;
  const goalNow = !d.goalReached && todayXp >= s.dailyGoal;
  // streak milestones (once per streak run)
  const rewards = streak === 1 && s.streak !== 1 ? [] : s.streakRewards ?? [];
  const m = milestoneAt({ ...s, streakRewards: rewards }, streak);
  let gems = s.gems + (goalNow ? DAILY_GOAL_REWARD : 0);
  let freezes = s.streakFreezes;
  if (m) {
    gems += m.reward;
    freezes = Math.min(MAX_FREEZES, freezes + (m.freeze ?? 0));
  }
  return {
    ...s,
    gems,
    streakFreezes: freezes,
    streakRewards: m ? [...rewards, m.days] : rewards,
    xp: s.xp + xp,
    xpByDay: { ...s.xpByDay, [today]: (s.xpByDay[today] ?? 0) + xp },
    streak,
    longestStreak: Math.max(s.longestStreak, streak),
    lastActive: today,
    srs,
    mistakes,
    daily: {
      ...d,
      xp: d.xp + xp,
      reviewed: d.reviewed + reviewed,
      lessons: d.lessons + (daily.lessons ?? 0),
      perfect: d.perfect + (daily.perfect ?? 0),
      lightning: d.lightning + (daily.lightning ?? 0),
      bestCombo: Math.max(d.bestCombo, daily.bestCombo ?? 0),
      goalReached: d.goalReached || goalNow,
    },
  };
}

function reducer(s: GameState, a: Action): GameState {
  switch (a.type) {
    case 'load':
      return checkStreak(a.state);
    case 'tick':
      return s;
    case 'onboard':
      return { ...s, onboarded: true, name: a.name, dailyGoal: a.goal };
    case 'finish': {
      const next = applyActivity(s, a.xp, a.reviews, {
        lessons: 1,
        perfect: a.perfect ? 1 : 0,
        bestCombo: a.bestCombo,
      });
      const completed = { ...next.completed };
      if (a.lessonId) completed[a.lessonId] = (completed[a.lessonId] ?? 0) + 1;
      return {
        ...next,
        gems: next.gems + (a.perfect ? 10 : 5),
        completed,
        learned: Array.from(new Set([...s.learned, ...a.learned])),
        perfectLessons: s.perfectLessons + (a.perfect ? 1 : 0),
        lessonsDone: s.lessonsDone + 1,
      };
    }
    case 'lightning': {
      const next = applyActivity(s, a.xp, a.reviews, { lightning: 1 });
      return { ...next, lightningBest: Math.max(s.lightningBest, a.score), gems: next.gems + Math.floor(a.score / 2) };
    }
    case 'claimQuest': {
      const d = currentDaily(s);
      if (d.claimed.includes(a.id)) return s;
      return { ...s, gems: s.gems + a.reward, daily: { ...d, claimed: [...d.claimed, a.id] } };
    }
    case 'buyFreeze':
      if (s.gems < FREEZE_COST || s.streakFreezes >= MAX_FREEZES) return s;
      return { ...s, gems: s.gems - FREEZE_COST, streakFreezes: s.streakFreezes + 1 };
    case 'buyDouble':
      if (s.gems < DOUBLE_XP_COST) return s;
      return { ...s, gems: s.gems - DOUBLE_XP_COST, doubleXpUntil: Math.max(a.now, s.doubleXpUntil) + 15 * 60 * 1000 };
    case 'chest':
      if (s.openedChests.includes(a.id)) return s;
      return { ...s, gems: s.gems + a.gems, openedChests: [...s.openedChests, a.id], completed: { ...s.completed, [a.id]: 1 } };
    case 'settings':
      return { ...s, ...a.patch };
    case 'reset':
      return { ...initialState };
  }
}

interface Ctx {
  state: GameState;
  ready: boolean;
  dispatch: React.Dispatch<Action>;
  haptic: (kind: 'success' | 'error' | 'tap') => void;
  isDoubleXp: boolean;
}

const GameContext = createContext<Ctx | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState(Date.now());
  const loaded = useRef(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) dispatch({ type: 'load', state: { ...initialState, ...JSON.parse(raw) } });
      } catch {
        // corrupted storage: start fresh
      }
      loaded.current = true;
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state]);

  // keep the daily reminder notifications in sync with progress
  useEffect(() => {
    if (!ready) return;
    syncReminders(state);
  }, [ready, state.lastActive, state.streak, state.reminders?.enabled, state.reminders?.hour]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 20000);
    return () => clearInterval(t);
  }, []);

  const haptic = useCallback(
    (kind: 'success' | 'error' | 'tap') => {
      if (!state.haptics || Platform.OS === 'web') return;
      if (kind === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      else if (kind === 'error') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      else Haptics.selectionAsync().catch(() => {});
    },
    [state.haptics],
  );

  const value = useMemo(
    () => ({ state, ready, dispatch, haptic, isDoubleXp: state.doubleXpUntil > now }),
    [state, ready, haptic, now],
  );
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const c = useContext(GameContext);
  if (!c) throw new Error('useGame must be used inside GameProvider');
  return c;
}

/** Skin tone chosen by the user, used by the hand drawings. */
export function useSkinTone() {
  const c = useContext(GameContext);
  return c?.state.skinTone ?? 0;
}
