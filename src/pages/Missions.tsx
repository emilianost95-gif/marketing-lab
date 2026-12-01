import { ArrowRight, Check, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useProgress } from '../context/ProgressContext';
import { MISSIONS } from '../data/progression';
import { Card, PageHeader, Pill, ProgressBar } from '../components/ui/Primitives';
import { cx } from '../utils/format';

export default function Missions() {
  const { state } = useProgress();
  const done = MISSIONS.filter((m) => state.missions[m.id]).length;
  const earned = MISSIONS.reduce((a, m) => a + (state.missions[m.id]?.xpEarned ?? 0), 0);
  const max = MISSIONS.reduce((a, m) => a + m.maxXp, 0);

  return (
    <div>
      <PageHeader
        eyebrow="Campaña de aprendizaje"
        title="Misiones"
        description="Diez casos prácticos sobre Ñamfri Burgers, en orden de dificultad. Cada decisión se evalúa y se explica: no hay respuestas mágicas, hay tradeoffs."
      />
      <Card className="mb-6 p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="label">Progreso de campaña</p>
            <p className="num mt-1 text-2xl font-semibold">{done}<span className="text-ink-500">/10</span></p>
          </div>
          <p className="num text-sm text-ink-400">{earned.toLocaleString('es-CL')} / {max.toLocaleString('es-CL')} XP de misiones</p>
        </div>
        <ProgressBar value={earned / max} className="mt-3" />
      </Card>

      <div className="grid gap-3 md:grid-cols-2">
        {MISSIONS.map((m, i) => {
          const r = state.missions[m.id];
          const isNext = !r && MISSIONS.slice(0, i).every((x) => state.missions[x.id]);
          return (
            <Link key={m.id} to={`/misiones/${m.id}`} className={cx('card card-hover group flex gap-4 p-4 sm:p-5 animate-rise', isNext && 'border-ember-500/40')} style={{ animationDelay: `${i * 40}ms` }}>
              <span className={cx('num grid size-12 shrink-0 place-items-center rounded-xl border text-base font-semibold',
                r ? 'border-basil-500/40 bg-basil-500/10 text-basil-400' : isNext ? 'border-ember-500/40 bg-ember-500/10 text-ember-300' : 'border-white/10 text-ink-400')}>
                {r ? <Check className="size-5" /> : m.number}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-display text-lg font-semibold leading-tight">{m.title}</p>
                    <p className="text-sm text-ink-400">{m.subtitle}</p>
                  </div>
                  {r && <Pill tone={r.score >= 80 ? 'basil' : 'cheese'}>{r.score}</Pill>}
                  {isNext && <Pill tone="ember">Siguiente</Pill>}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {m.concepts.map((c) => <Pill key={c}>{c}</Pill>)}
                  <span className="ml-auto flex items-center gap-3 text-xs text-ink-500">
                    <span className="flex items-center gap-1"><Clock className="size-3" />{m.minutes}′</span>
                    <span className="num">{r ? `${r.xpEarned}/` : ''}{m.maxXp} XP</span>
                    <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5 group-hover:text-ember-400" />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
