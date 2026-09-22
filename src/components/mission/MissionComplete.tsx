import type { ReactNode } from 'react';
import { ArrowRight, RotateCcw, Sparkles } from 'lucide-react';
import type { MissionId } from '../../types';
import type { CompletionOutcome } from '../../context/ProgressContext';
import { BADGES, MISSIONS } from '../../data/progression';
import { Button, ButtonLink } from '../ui/Button';
import { Card, Pill, ScoreRing } from '../ui/Primitives';
import { scoreVerdict } from './DecisionFeedback';

export interface Breakdown { label: string; points: number; max: number; note?: string }

export function MissionComplete({ id, score, outcome, breakdown, children, onRetry }: {
  id: MissionId; score: number; outcome: CompletionOutcome; breakdown?: Breakdown[]; children?: ReactNode; onRetry: () => void;
}) {
  const idx = MISSIONS.findIndex((m) => m.id === id);
  const next = MISSIONS[idx + 1];

  return (
    <div className="space-y-5 animate-rise">
      <Card className="overflow-hidden p-5 sm:p-7">
        <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-ember-500/10 blur-3xl" />
        <div className="relative flex flex-col items-center gap-6 sm:flex-row sm:items-center">
          <ScoreRing score={score} size={132} />
          <div className="flex-1 text-center sm:text-left">
            <p className="label text-ember-400">Evaluación</p>
            <h2 className="mt-1 font-display text-2xl font-semibold">{scoreVerdict(score)}</h2>
            <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
              <Pill tone={outcome.xpGained > 0 ? 'ember' : 'neutral'}>
                <Sparkles className="size-3" /> {outcome.xpGained > 0 ? `+${outcome.xpGained} XP` : 'Sin XP nueva'}
              </Pill>
              {outcome.previousBest !== undefined && (
                <Pill tone={outcome.isNewBest ? 'basil' : 'neutral'}>
                  {outcome.isNewBest ? `Nuevo récord (antes ${outcome.previousBest})` : `Tu mejor: ${outcome.previousBest}`}
                </Pill>
              )}
              {outcome.newBadges.map((b) => (
                <Pill key={b} tone="cheese">Insignia: {BADGES.find((x) => x.id === b)?.name}</Pill>
              ))}
            </div>
            {outcome.xpGained === 0 && outcome.previousBest !== undefined && (
              <p className="mt-3 text-xs text-ink-500">La XP solo se suma cuando superás tu mejor puntaje.</p>
            )}
          </div>
        </div>

        {breakdown && breakdown.length > 0 && (
          <div className="relative mt-6 grid gap-2 border-t border-white/[0.06] pt-5 sm:grid-cols-2">
            {breakdown.map((b) => (
              <div key={b.label} className="rounded-lg bg-white/[0.02] px-3 py-2.5">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-ink-200">{b.label}</span>
                  <span className="num text-ink-300">{Math.round(b.points)}/{b.max}</span>
                </div>
                <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/[0.06]">
                  <div className="h-full rounded-full bg-ember-500" style={{ width: `${(b.points / b.max) * 100}%` }} />
                </div>
                {b.note && <p className="mt-1.5 text-xs text-ink-400">{b.note}</p>}
              </div>
            ))}
          </div>
        )}
      </Card>

      {children}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
        <Button variant="secondary" onClick={onRetry}><RotateCcw className="size-4" /> Reintentar con otras decisiones</Button>
        {next ? (
          <ButtonLink to={`/misiones/${next.id}`}>Siguiente: {next.title} <ArrowRight className="size-4" /></ButtonLink>
        ) : (
          <ButtonLink to="/logros">Ver mis logros <ArrowRight className="size-4" /></ButtonLink>
        )}
      </div>
    </div>
  );
}
