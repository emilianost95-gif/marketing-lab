import { ArrowRight, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useProgress } from '../context/ProgressContext';
import { LESSONS, LESSON_XP } from '../data/lessons';
import { missionById } from '../data/progression';
import { PageHeader, Pill, ProgressBar, Card } from '../components/ui/Primitives';
import { cx } from '../utils/format';

const BLOCKS = [
  { title: 'Fundamentos', ids: ['fundamentos', 'cliente-ideal', 'segmentacion', 'propuesta-valor', 'branding'] },
  { title: 'Comunicación y adquisición', ids: ['copywriting', 'redes-sociales', 'publicidad', 'embudos', 'landing-pages'] },
  { title: 'Medición y crecimiento', ids: ['metricas', 'ab-testing', 'retencion', 'fidelizacion', 'roi-roas', 'estrategia'] },
];

export default function Learn() {
  const { state } = useProgress();
  const done = Object.keys(state.lessons).length;
  return (
    <div>
      <PageHeader
        eyebrow="Currículum"
        title="Aprender"
        description="16 conceptos, cada uno con explicación breve, un ejemplo aplicado a Ñamfri Burgers y una decisión para practicar. Cinco minutos cada uno."
      />
      <Card className="mb-8 p-5">
        <div className="flex items-center justify-between">
          <p className="label">Lecciones completadas</p>
          <p className="num text-sm text-ink-300">{done}/{LESSONS.length}</p>
        </div>
        <ProgressBar value={done / LESSONS.length} tone="basil" className="mt-3" />
      </Card>

      <div className="space-y-8">
        {BLOCKS.map((b) => (
          <section key={b.title}>
            <h2 className="label mb-3">{b.title}</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {b.ids.map((id) => {
                const l = LESSONS.find((x) => x.id === id)!;
                const r = state.lessons[id];
                const m = l.missionId ? missionById(l.missionId) : undefined;
                return (
                  <Link key={id} to={`/aprender/${id}`} className="card card-hover group flex flex-col p-4">
                    <div className="flex items-center justify-between">
                      <span className={cx('num grid size-8 place-items-center rounded-lg border text-xs font-semibold', r ? 'border-basil-500/40 bg-basil-500/10 text-basil-400' : 'border-white/10 text-ink-400')}>
                        {r ? <Check className="size-4" /> : String(l.order).padStart(2, '0')}
                      </span>
                      {r ? <Pill tone={r.score >= 80 ? 'basil' : 'cheese'}>{r.score} pts</Pill> : <span className="num text-xs text-ink-500">+{LESSON_XP} XP</span>}
                    </div>
                    <p className="mt-3 font-display font-semibold">{l.title}</p>
                    <p className="mt-0.5 text-sm text-ink-400">{l.tagline}</p>
                    <div className="mt-auto flex items-center justify-between pt-4 text-xs text-ink-500">
                      <span>{m ? `Se practica en Misión ${m.number}` : ''}</span>
                      <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5 group-hover:text-ember-400" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
