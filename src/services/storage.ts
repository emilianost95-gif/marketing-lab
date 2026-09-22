import type { ProgressState } from '../types';
import { LUCA_PIZZA } from '../data/business';

const KEY = 'marketing-lab:v1';

export const initialProgress = (): ProgressState => ({
  version: 1,
  xp: 0,
  missions: {},
  lessons: {},
  badges: {},
  activeDays: [],
  experimentsRun: 0,
  coachMessages: 0,
  customBusinesses: [],
  activeBusinessId: LUCA_PIZZA.id,
  onboarded: false,
});

/** Capa de persistencia. Hoy localStorage; mañana puede ser una API sin tocar la UI. */
export const storage = {
  load(): ProgressState {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return initialProgress();
      const parsed = JSON.parse(raw) as Partial<ProgressState>;
      return { ...initialProgress(), ...parsed, version: 1 };
    } catch {
      return initialProgress();
    }
  },
  save(state: ProgressState) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* modo privado o storage lleno: la app sigue funcionando en memoria */
    }
  },
  reset() {
    try { localStorage.removeItem(KEY); } catch { /* noop */ }
  },
  /** Borradores por misión (lo que el usuario va escribiendo) */
  loadDraft<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(`${KEY}:draft:${key}`);
      return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
    } catch { return fallback; }
  },
  saveDraft(key: string, value: unknown) {
    try { localStorage.setItem(`${KEY}:draft:${key}`, JSON.stringify(value)); } catch { /* noop */ }
  },
};
