import { Award, Sparkles, TrendingUp, X } from 'lucide-react';
import { useProgress } from '../../context/ProgressContext';

export function Toasts() {
  const { toasts, dismissToast } = useProgress();
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[calc(4rem+env(safe-area-inset-top))] z-[60] flex flex-col items-center gap-2 px-4 lg:inset-x-auto lg:right-6 lg:top-6 lg:items-end">
      {toasts.slice(-3).map((t) => {
        const Icon = t.kind === 'badge' ? Award : t.kind === 'level' ? TrendingUp : Sparkles;
        return (
          <div key={t.id} className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-white/10 bg-ink-800/95 p-3 shadow-2xl backdrop-blur animate-rise">
            <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${t.kind === 'xp' ? 'bg-ember-500/15 text-ember-400' : t.kind === 'badge' ? 'bg-cheese-400/15 text-cheese-400' : 'bg-basil-500/15 text-basil-400'}`}>
              <Icon className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{t.title}</p>
              {t.body && <p className="text-xs text-ink-400">{t.body}</p>}
            </div>
            <button onClick={() => dismissToast(t.id)} className="text-ink-500 hover:text-ink-200" aria-label="Cerrar"><X className="size-4" /></button>
          </div>
        );
      })}
    </div>
  );
}
