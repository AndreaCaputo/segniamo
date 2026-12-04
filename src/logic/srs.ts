import type { GameState, SrsCard } from '../state/types';
import { addDays, dayKey } from '../utils/date';

/** Days until the next review for each Leitner box. */
const INTERVALS = [0, 1, 2, 4, 7, 15];
export const MAX_BOX = 5;

export function reviewCard(card: SrsCard | undefined, correct: boolean, today = dayKey()): SrsCard {
  const c = card ?? { box: 0, due: today, seen: 0, correct: 0 };
  const box = correct ? Math.min(MAX_BOX, c.box + 1) : Math.max(1, c.box - 2);
  return {
    box,
    due: addDays(today, correct ? INTERVALS[box] : 0),
    seen: c.seen + 1,
    correct: c.correct + (correct ? 1 : 0),
  };
}

/** Mastery 0..5 shown as stamps on the postcard. */
export function mastery(s: GameState, signId: string): number {
  return s.srs[signId]?.box ?? (s.learned.includes(signId) ? 1 : 0);
}

/** Learned signs whose review date has come. */
export function dueSigns(s: GameState, today = dayKey()): string[] {
  return s.learned.filter((id) => {
    const c = s.srs[id];
    return !c || c.due <= today;
  });
}

export const MASTERY_LABEL = ['Nuovo', 'Visto', 'In corso', 'Buono', 'Ottimo', 'Padroneggiato'];
