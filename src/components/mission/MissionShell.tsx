import type { ReactNode } from 'react';
import { ArrowLeft, Clock, MessageCircleQuestion } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { MissionId } from '../../types';
import { missionById } from '../../data/progression';
import { useProgress } from '../../context/ProgressContext';
import { useCoach } from '../../context/CoachContext';
import { useMissionContext } from '../../hooks/useMissionContext';
import { cx } from '../../utils/format';
import { Pill } from '../ui/Primitives';

/** Estructura común de todas las misiones: cabecera, pasos y acceso al Coach. */
export function MissionShell({ id, steps, step, children }: { id: MissionId; steps?: string[]; step?: number; children: ReactNode }) {
  useMissionContext(id);
  const meta = missionById(id)!;
  const { state } = useProgress();
  const { setOpen } = useCoach();
  const best = state.missions[id]?.score;

  return (
    <div className="mx-auto max-w-4xl">
      <Link to="/misiones" className="mb-5 inline-flex items-center gap-1.5 text-sm text-ink-400 transition hover:text-ink-100">
        <ArrowLeft className="size-4" /> Misiones
      </Link>

      <header className="mb-6 animate-rise">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="num rounded-md bg-ember-500/15 px-2 py-0.5 text-xs font-semibold text-ember-300">MISIÓN {meta.number}</span>
          {meta.concepts.map((c) => <Pill key={c}>{c}</Pill>)}
          <span className="inline-flex items-center gap-1 text-xs text-ink-500"><Clock className="size-3" /> {meta.minutes} min</span>
          {best !== undefined && <Pill tone="basil">Mejor: {best}</Pill>}
        </div>
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{meta.title}</h1>
            <p className="mt-1 text-ink-300">{meta.subtitle}</p>
          </div>
          <button
            onClick={() => setOpen(true)}
            className="hidden shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-ink-300 transition hover:border-white/20 hover:text-ink-100 sm:inline-flex"
          >
            <MessageCircleQuestion className="size-4" /> Preguntale al Coach
          </button>
        </div>

        {steps && step !== undefined && (
          <ol className="mt-5 flex gap-1.5" aria-label="Progreso de la misión">
            {steps.map((s, i) => (
              <li key={s} className="flex-1">
                <div className={cx('h-1 rounded-full transition-colors duration-500', i <= step ? 'bg-ember-500' : 'bg-white/[0.08]')} />
                <p className={cx('mt-1.5 hidden truncate font-mono text-[10px] uppercase tracking-wider sm:block', i === step ? 'text-ink-200' : 'text-ink-500')}>{s}</p>
              </li>
            ))}
          </ol>
        )}
      </header>
      {children}
    </div>
  );
}
