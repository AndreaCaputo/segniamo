import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { GameState, initialState } from './types';
import { Action, reducer } from './reducer';
import { syncReminders } from '../logic/reminders';

export type { Review } from './reducer';

const STORAGE_KEY = 'segniamo_state_v1';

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
      let raw: string | null;
      try {
        raw = await AsyncStorage.getItem(STORAGE_KEY);
      } catch {
        // storage unreadable: play without saving, so the real progress is never overwritten
        setReady(true);
        return;
      }
      if (raw) {
        try {
          dispatch({ type: 'load', state: { ...initialState, ...JSON.parse(raw) } });
        } catch {
          // corrupted save: keep a copy for recovery, then start fresh
          AsyncStorage.setItem(`${STORAGE_KEY}_corrupt`, raw).catch(() => {});
        }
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

  // re-render once when the double-XP boost runs out (no timer otherwise)
  useEffect(() => {
    const left = state.doubleXpUntil - Date.now();
    if (left <= 0) return;
    const t = setTimeout(() => setNow(Date.now()), left + 50);
    return () => clearTimeout(t);
  }, [state.doubleXpUntil]);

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
