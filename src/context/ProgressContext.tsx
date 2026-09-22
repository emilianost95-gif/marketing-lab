import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Business, MissionId, ProgressState } from '../types';
import { storage, initialProgress } from '../services/storage';
import { BADGES, MISSIONS, levelFor } from '../data/progression';
import { LESSON_XP } from '../data/lessons';
import { LUCA_PIZZA } from '../data/business';
import { todayKey } from '../utils/format';

export interface Toast {
  id: number;
  kind: 'xp' | 'badge' | 'level';
  title: string;
  body?: string;
}

export interface CompletionOutcome {
  xpGained: number;
  isNewBest: boolean;
  previousBest?: number;
  newBadges: string[];
  leveledUp: boolean;
}

interface ProgressApi {
  state: ProgressState;
  level: ReturnType<typeof levelFor>;
  streak: number;
  business: Business;
  businesses: Business[];
  completionPct: number;
  toasts: Toast[];
  dismissToast: (id: number) => void;
  completeMission: (id: MissionId, score: number, summary?: Record<string, unknown>) => CompletionOutcome;
  completeLesson: (lessonId: string, score: number, optionId: string) => CompletionOutcome;
  recordExperiment: (extra?: { roas?: number }) => void;
  recordCoachMessage: () => void;
  unlockBadge: (id: string) => void;
  saveBusiness: (b: Business) => void;
  deleteBusiness: (id: string) => void;
  setActiveBusiness: (id: string) => void;
  markOnboarded: () => void;
  resetAll: () => void;
}

const Ctx = createContext<ProgressApi | null>(null);

function computeStreak(days: string[]): number {
  if (!days.length) return 0;
  const set = new Set(days);
  const d = new Date();
  // Si hoy no hubo actividad, la racha sigue viva si ayer sí.
  if (!set.has(todayKey(d))) d.setDate(d.getDate() - 1);
  let streak = 0;
  while (set.has(todayKey(d))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

/** Reglas de insignias automáticas, evaluadas después de cada cambio. */
function evaluateBadges(s: ProgressState, extra: { roas?: number } = {}): string[] {
  const earned: string[] = [];
  const has = (id: string) => Boolean(s.badges[id]);
  const done = Object.values(s.missions).filter(Boolean);
  const check = (id: string, cond: boolean) => { if (cond && !has(id)) earned.push(id); };

  check('first-mission', done.length >= 1);
  check('sharp', done.some((m) => m!.score >= 90));
  check('persona', Boolean(s.missions.m02));
  check('copy', Boolean(s.missions.m04));
  check('funnel', Boolean(s.missions.m07 && s.missions.m07.score >= 70));
  check('scientist', Boolean(s.missions.m08));
  check('lessons5', Object.keys(s.lessons).length >= 5);
  check('lessons16', Object.keys(s.lessons).length >= 16);
  check('lab', s.experimentsRun >= 10);
  check('streak3', computeStreak(s.activeDays) >= 3);
  check('owner', s.customBusinesses.length >= 1);
  check('socratic', s.coachMessages >= 5);
  check('all-missions', MISSIONS.every((m) => s.missions[m.id]));
  check('roas3', (extra.roas ?? 0) >= 3);
  return earned;
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProgressState>(() => storage.load());
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  useEffect(() => { storage.save(state); }, [state]);

  const pushToast = useCallback((t: Omit<Toast, 'id'>) => {
    const id = ++toastId.current;
    setToasts((prev) => [...prev, { ...t, id }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 4200);
  }, []);

  // Ref sincronizada: permite calcular el siguiente estado y devolver el resultado
  // (XP ganada, insignias nuevas) en el mismo evento, sin esperar al re-render.
  const stateRef = useRef(state);
  stateRef.current = state;

  /** Aplica un cambio, registra actividad del día, evalúa insignias y nivel. */
  const commit = useCallback(
    (mutate: (s: ProgressState) => ProgressState, extra?: { roas?: number }) => {
      const prev = stateRef.current;
      let next = mutate(prev);
      const today = todayKey();
      if (!next.activeDays.includes(today)) next = { ...next, activeDays: [...next.activeDays, today].slice(-120) };
      const newBadges = evaluateBadges(next, extra);
      if (newBadges.length) {
        const now = new Date().toISOString();
        next = { ...next, badges: { ...next.badges, ...Object.fromEntries(newBadges.map((b) => [b, now])) } };
      }
      const leveledUp = levelFor(next.xp).current.level > levelFor(prev.xp).current.level;
      stateRef.current = next;
      setState(next);
      return { newBadges, leveledUp };
    },
    [],
  );

  // Los toasts se disparan fuera del setState para no duplicarse en StrictMode.
  const announce = useCallback(
    (xpGained: number, newBadges: string[], leveledUp: boolean, xpAfter: number) => {
      if (xpGained > 0) pushToast({ kind: 'xp', title: `+${xpGained} XP` });
      newBadges.forEach((id) => {
        const b = BADGES.find((x) => x.id === id);
        if (b) pushToast({ kind: 'badge', title: `Insignia: ${b.name}`, body: b.description });
      });
      if (leveledUp) {
        const l = levelFor(xpAfter).current;
        pushToast({ kind: 'level', title: `Nivel ${String(l.level).padStart(2, '0')} — ${l.name}`, body: 'Subiste de nivel.' });
      }
    },
    [pushToast],
  );

  const completeMission = useCallback<ProgressApi['completeMission']>((id, score, summary) => {
    const meta = MISSIONS.find((m) => m.id === id)!;
    const prev = stateRef.current.missions[id];
    const prevBest = prev?.score ?? 0;
    const newXpTotal = Math.round((score / 100) * meta.maxXp);
    const prevXpTotal = Math.round((prevBest / 100) * meta.maxXp);
    // Solo sumás la diferencia si mejorás tu mejor puntaje: repetir no "farmea" XP.
    const xpGained = Math.max(0, newXpTotal - prevXpTotal);
    const isNewBest = score > prevBest;
    const roas = typeof summary?.roas === 'number' ? (summary.roas as number) : undefined;
    const xpAfter = stateRef.current.xp + xpGained;

    const { newBadges, leveledUp } = commit(
      (s) => ({
        ...s,
        xp: s.xp + xpGained,
        missions: {
          ...s.missions,
          [id]: {
            score: Math.max(score, prevBest),
            xpEarned: Math.max(newXpTotal, prevXpTotal),
            completedAt: new Date().toISOString(),
            attempts: (prev?.attempts ?? 0) + 1,
            summary: isNewBest || !prev ? summary : prev.summary,
          },
        },
      }),
      { roas },
    );
    announce(xpGained, newBadges, leveledUp, xpAfter);
    return { xpGained, isNewBest, previousBest: prev?.score, newBadges, leveledUp };
  }, [commit, announce]);

  const completeLesson = useCallback<ProgressApi['completeLesson']>((lessonId, score, optionId) => {
    const prev = stateRef.current.lessons[lessonId];
    const xpGained = prev ? 0 : Math.round(LESSON_XP * (0.5 + score / 200));
    const xpAfter = stateRef.current.xp + xpGained;
    const { newBadges, leveledUp } = commit((s) => ({
      ...s,
      xp: s.xp + xpGained,
      lessons: { ...s.lessons, [lessonId]: { score: Math.max(score, prev?.score ?? 0), optionId, completedAt: new Date().toISOString() } },
    }));
    announce(xpGained, newBadges, leveledUp, xpAfter);
    return { xpGained, isNewBest: !prev || score > prev.score, previousBest: prev?.score, newBadges, leveledUp };
  }, [commit, announce]);

  const recordExperiment = useCallback((extra?: { roas?: number }) => {
    const { newBadges } = commit((s) => ({ ...s, experimentsRun: s.experimentsRun + 1 }), extra);
    announce(0, newBadges, false, stateRef.current.xp);
  }, [commit, announce]);

  const recordCoachMessage = useCallback(() => {
    const { newBadges } = commit((s) => ({ ...s, coachMessages: s.coachMessages + 1 }));
    announce(0, newBadges, false, stateRef.current.xp);
  }, [commit, announce]);

  const unlockBadge = useCallback((id: string) => {
    if (stateRef.current.badges[id]) return;
    commit((s) => ({ ...s, badges: { ...s.badges, [id]: new Date().toISOString() } }));
    announce(0, [id], false, stateRef.current.xp);
  }, [commit, announce]);

  const saveBusiness = useCallback((b: Business) => {
    const { newBadges } = commit((s) => {
      const exists = s.customBusinesses.some((x) => x.id === b.id);
      const list = exists ? s.customBusinesses.map((x) => (x.id === b.id ? b : x)) : [...s.customBusinesses, b];
      return { ...s, customBusinesses: list, activeBusinessId: b.id };
    });
    announce(0, newBadges, false, stateRef.current.xp);
  }, [commit, announce]);

  const deleteBusiness = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      customBusinesses: s.customBusinesses.filter((b) => b.id !== id),
      activeBusinessId: s.activeBusinessId === id ? LUCA_PIZZA.id : s.activeBusinessId,
    }));
  }, []);

  const setActiveBusiness = useCallback((id: string) => setState((s) => ({ ...s, activeBusinessId: id })), []);
  const markOnboarded = useCallback(() => setState((s) => ({ ...s, onboarded: true })), []);
  const resetAll = useCallback(() => { storage.reset(); setState(initialProgress()); }, []);
  const dismissToast = useCallback((id: number) => setToasts((p) => p.filter((t) => t.id !== id)), []);

  const api = useMemo<ProgressApi>(() => {
    const businesses = [LUCA_PIZZA, ...state.customBusinesses];
    const business = businesses.find((b) => b.id === state.activeBusinessId) ?? LUCA_PIZZA;
    const missionsDone = MISSIONS.filter((m) => state.missions[m.id]).length;
    const lessonsDone = Object.keys(state.lessons).length;
    return {
      state,
      level: levelFor(state.xp),
      streak: computeStreak(state.activeDays),
      business,
      businesses,
      completionPct: (missionsDone + lessonsDone) / (MISSIONS.length + 16),
      toasts,
      dismissToast,
      completeMission,
      completeLesson,
      recordExperiment,
      recordCoachMessage,
      unlockBadge,
      saveBusiness,
      deleteBusiness,
      setActiveBusiness,
      markOnboarded,
      resetAll,
    };
  }, [state, toasts, dismissToast, completeMission, completeLesson, recordExperiment, recordCoachMessage, unlockBadge, saveBusiness, deleteBusiness, setActiveBusiness, markOnboarded, resetAll]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useProgress() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useProgress debe usarse dentro de <ProgressProvider>');
  return ctx;
}
