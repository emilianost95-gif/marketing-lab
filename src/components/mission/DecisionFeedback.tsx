import { useState } from 'react';
import { ChevronDown, Lightbulb, ShieldAlert, Target } from 'lucide-react';
import type { DecisionOption } from '../../types';
import { cx } from '../../utils/format';
import { Pill } from '../ui/Primitives';

export function scoreTone(score: number) {
  return score >= 80 ? 'basil' : score >= 55 ? 'cheese' : 'ember';
}

export function scoreVerdict(score: number) {
  if (score >= 85) return 'Decisión sólida';
  if (score >= 65) return 'Buena, con matices';
  if (score >= 45) return 'Puede funcionar, pero hay mejores caminos';
  return 'Arriesgada en este contexto';
}

/**
 * El corazón pedagógico: nunca "Correcto/Incorrecto".
 * "Elegiste X porque ___. Puede funcionar si ___, pero tiene este riesgo: ___."
 */
export function DecisionFeedback({ option, all, className }: { option: DecisionOption; all?: DecisionOption[]; className?: string }) {
  const [showOthers, setShowOthers] = useState(false);
  const others = all?.filter((o) => o.id !== option.id) ?? [];
  return (
    <div className={cx('animate-rise rounded-xl border border-white/10 bg-ink-850/80 p-4', className)}>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Pill tone={scoreTone(option.score)}>{option.score} pts</Pill>
        <span className="text-sm font-medium text-ink-100">{scoreVerdict(option.score)}</span>
      </div>
      <FeedbackBody option={option} />
      {others.length > 0 && (
        <div className="mt-3 border-t border-white/[0.06] pt-3">
          <button onClick={() => setShowOthers((v) => !v)} className="flex items-center gap-1.5 text-xs font-medium text-ink-400 hover:text-ink-200">
            <ChevronDown className={cx('size-3.5 transition', showOthers && 'rotate-180')} />
            {showOthers ? 'Ocultar' : 'Ver'} el análisis de las otras opciones
          </button>
          {showOthers && (
            <div className="mt-3 space-y-3">
              {others.map((o) => (
                <div key={o.id} className="rounded-lg border border-white/[0.06] p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p className="text-sm text-ink-200">{o.label}</p>
                    <Pill tone={scoreTone(o.score)}>{o.score}</Pill>
                  </div>
                  <FeedbackBody option={o} compact />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function FeedbackBody({ option, compact }: { option: Pick<DecisionOption, 'label' | 'why' | 'worksIf' | 'risk'>; compact?: boolean }) {
  return (
    <div className={cx('space-y-2 text-sm leading-relaxed', compact && 'text-xs')}>
      <p className="flex gap-2 text-ink-200">
        <Target className="mt-0.5 size-4 shrink-0 text-ink-400" />
        <span>
          {!compact && <>Elegiste <strong className="font-semibold text-ink-100">"{option.label}"</strong> porque </>}
          {compact && 'Se elige porque '}
          {option.why}.
        </span>
      </p>
      <p className="flex gap-2 text-ink-300">
        <Lightbulb className="mt-0.5 size-4 shrink-0 text-basil-400" />
        <span>Puede funcionar si {option.worksIf}.</span>
      </p>
      <p className="flex gap-2 text-ink-300">
        <ShieldAlert className="mt-0.5 size-4 shrink-0 text-ember-400" />
        <span>Riesgo: {option.risk}.</span>
      </p>
    </div>
  );
}

/** Versión para opciones de simuladores (sin puntaje propio). */
export function ChoiceRationale({ label, why, worksIf, risk }: { label: string; why: string; worksIf: string; risk: string }) {
  return (
    <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
      <FeedbackBody option={{ label, why, worksIf, risk }} />
    </div>
  );
}
