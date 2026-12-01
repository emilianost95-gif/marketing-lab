import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Bot, Target } from 'lucide-react';
import { useProgress } from '../../context/ProgressContext';
import { NAMFRI, NAMFRI_PROFILE } from '../../data/business';
import { Button } from '../ui/Button';
import { BurgerGlyph, LabMark } from './Brand';
import { clp, cx, num } from '../../utils/format';

/** Bienvenida de primera vez: explica qué es la app, presenta el caso y propone por dónde empezar. */
export function Welcome() {
  const { state, markOnboarded } = useProgress();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  if (state.onboarded) return null;

  const k = NAMFRI_PROFILE.kpis;
  const finish = (to?: string) => { markOnboarded(); if (to) navigate(to); };

  const steps = [
    {
      title: 'Aprendé marketing haciendo',
      body: (
        <>
          <p>Acá no hay que memorizar teoría: vas a tomar decisiones de marketing reales y ver qué pasa con los números.</p>
          <p className="mt-3">Cada decisión se explica: <span className="text-ink-100">por qué funciona, cuándo funciona y qué riesgo tiene</span>. Equivocarte es parte del juego: podés repetir todo.</p>
        </>
      ),
    },
    {
      title: `Desde hoy manejás el marketing de ${NAMFRI.name}`,
      body: (
        <>
          <p>{NAMFRI_PROFILE.tagline}</p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            {[['Pedidos/mes', num(k.monthlyOrders)], ['Ticket', clp(NAMFRI.avgTicket)], ['Presupuesto', clp(NAMFRI.budget)]].map(([l, v]) => (
              <div key={l} className="rounded-xl border border-white/10 bg-white/[0.03] px-2 py-3">
                <p className="num text-sm font-semibold text-ink-100">{v}</p>
                <p className="mt-0.5 text-[10px] uppercase tracking-wider text-ink-500">{l}</p>
              </div>
            ))}
          </div>
          <p className="mt-4"><span className="text-ink-100">El problema:</span> {NAMFRI_PROFILE.problem}</p>
        </>
      ),
    },
    {
      title: '¿Por dónde empiezo?',
      body: (
        <ul className="space-y-3">
          <li className="flex gap-3"><Target className="mt-0.5 size-5 shrink-0 text-ember-400" /><span><span className="text-ink-100">Misiones:</span> 10 casos en orden de dificultad. Empezá por la 01.</span></li>
          <li className="flex gap-3"><BookOpen className="mt-0.5 size-5 shrink-0 text-ember-400" /><span><span className="text-ink-100">Aprender:</span> 16 lecciones de 5 minutos, por si querés la teoría antes.</span></li>
          <li className="flex gap-3"><Bot className="mt-0.5 size-5 shrink-0 text-ember-400" /><span><span className="text-ink-100">Coach:</span> el botón <span className="font-semibold">?</span> te ayuda a pensar con preguntas (no te da la respuesta).</span></li>
        </ul>
      ),
    },
  ];
  const last = step === steps.length - 1;

  return (
    <div className="fixed inset-0 z-[60] grid place-items-end bg-black/70 backdrop-blur-sm sm:place-items-center" role="dialog" aria-modal="true" aria-labelledby="welcome-title">
      <div className="relative w-full max-w-md overflow-hidden rounded-t-3xl border border-white/10 bg-ink-900 p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:rounded-3xl">
        <BurgerGlyph className="pointer-events-none absolute -right-14 -top-14 size-44 opacity-25" active={step + 1} />
        <div className="flex items-center gap-2"><LabMark className="size-7" /><span className="font-display text-sm font-semibold">Marketing Lab</span></div>
        <h2 id="welcome-title" className="mt-5 font-display text-2xl font-semibold leading-tight">{steps[step].title}</h2>
        <div className="mt-3 text-sm leading-relaxed text-ink-300">{steps[step].body}</div>

        <div className="mt-6 flex items-center justify-between">
          <div className="flex gap-1.5">
            {steps.map((_, i) => <span key={i} className={cx('h-1.5 rounded-full transition-all', i === step ? 'w-6 bg-ember-500' : 'w-1.5 bg-white/15')} />)}
          </div>
          <div className="flex gap-2">
            {!last && <Button variant="ghost" onClick={() => finish()}>Saltar</Button>}
            {last
              ? <Button onClick={() => finish('/misiones/m01')}>Empezar misión 01 <ArrowRight className="size-4" /></Button>
              : <Button onClick={() => setStep(step + 1)}>Siguiente <ArrowRight className="size-4" /></Button>}
          </div>
        </div>
      </div>
    </div>
  );
}
