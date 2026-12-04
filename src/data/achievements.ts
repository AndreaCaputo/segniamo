import type { GameState } from '../state/types';
import { ALL_LESSONS, SIGNS } from './course';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  emoji: string;
  color: string;
  progress: (s: GameState) => { value: number; goal: number };
}

const letterIds = SIGNS.filter((s) => s.category === 'Alfabeto').map((s) => s.id);

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first', title: 'Primo segno', description: 'Completa la tua prima lezione', emoji: '🌱', color: '#58CC02', progress: (s) => ({ value: s.lessonsDone, goal: 1 }) },
  { id: 'streak3', title: 'In fiamme', description: 'Raggiungi una serie di 3 giorni', emoji: '🔥', color: '#FF9600', progress: (s) => ({ value: s.longestStreak, goal: 3 }) },
  { id: 'streak7', title: 'Settimana perfetta', description: 'Raggiungi una serie di 7 giorni', emoji: '📅', color: '#FF4B4B', progress: (s) => ({ value: s.longestStreak, goal: 7 }) },
  { id: 'streak30', title: 'Inarrestabile', description: 'Raggiungi una serie di 30 giorni', emoji: '🏔️', color: '#CE82FF', progress: (s) => ({ value: s.longestStreak, goal: 30 }) },
  { id: 'xp100', title: 'Studioso', description: 'Guadagna 100 PE', emoji: '⚡', color: '#FFC800', progress: (s) => ({ value: s.xp, goal: 100 }) },
  { id: 'xp1000', title: 'Saggio', description: 'Guadagna 1000 PE', emoji: '🧠', color: '#1CB0F6', progress: (s) => ({ value: s.xp, goal: 1000 }) },
  { id: 'perfect', title: 'Perfezionista', description: 'Completa 5 lezioni senza errori', emoji: '💎', color: '#2BDEC4', progress: (s) => ({ value: s.perfectLessons, goal: 5 }) },
  {
    id: 'alphabet', title: 'Dattilologo', description: 'Impara tutte le 26 lettere', emoji: '🔤', color: '#8E8CFF',
    progress: (s) => ({ value: letterIds.filter((id) => s.learned.includes(id)).length, goal: letterIds.length }),
  },
  { id: 'words', title: 'Vocabolario', description: 'Impara 50 segni', emoji: '📚', color: '#FF86D0', progress: (s) => ({ value: s.learned.length, goal: 50 }) },
  {
    id: 'course', title: 'Diplomato LIS', description: 'Completa tutto il percorso', emoji: '🎓', color: '#58A700',
    progress: (s) => ({ value: ALL_LESSONS.filter((l) => (s.completed[l.id] ?? 0) > 0).length, goal: ALL_LESSONS.length }),
  },
];
