import { useState } from 'react';
import { ArrowRight, Check, Circle, FlaskConical } from 'lucide-react';
import { MissionShell } from '../../components/mission/MissionShell';
import { MissionComplete, type Breakdown } from '../../components/mission/MissionComplete';
import { DecisionFeedback, ChoiceRationale } from '../../components/mission/DecisionFeedback';
import { OptionCard } from '../../components/mission/OptionCard';
import { Button } from '../../components/ui/Button';
import { Card, Field, Pill } from '../../components/ui/Primitives';
import { useProgress, type CompletionOutcome } from '../../context/ProgressContext';
import { AB_AUDIENCES, AB_BUDGETS, AB_DESIGNS, AB_METRICS, AB_VARIANTS, gradeHypothesis, simulateAb, type AbResult } from '../../services/simulation/ab';
import { AbResultCard } from '../../components/sim/Ab';
import type { DecisionOption } from '../../types';
import { cx, dec } from '../../utils/format';

const STEPS = ['Diseño', 'Hipótesis', 'Resultados', 'Interpretación', 'Evaluación'];

export default function M08AbTest() {
  const { completeMission, state } = useProgress();
  const [step, setStep] = useState(0);
  const [design, setDesign] = useState('');
  const [metric, setMetric] = useState('');
  const [audience, setAudience] = useState('');
  const [budget, setBudget] = useState('');
  const [predicted, setPredicted] = useState<'A' | 'B' | ''>('');
  const [hypothesis, setHypothesis] = useState('');
  const [ab, setAb] = useState<AbResult | null>(null);
  const [interp, setInterp] = useState('');
  const [interpRevealed, setInterpRevealed] = useState(false);
  const [result, setResult] = useState<{ score: number; outcome: CompletionOutcome; breakdown: Breakdown[] } | null>(null);

  const hyp = gradeHypothesis(hypothesis);
  const designOpt = AB_DESIGNS.find((d) => d.id === design);
  const metricOpt = AB_METRICS.find((m) => m.id === metric);
  const budgetOpt = AB_BUDGETS.find((b) => b.id === budget);

  const run = () => {
    const r = simulateAb({ audience, budget: budgetOpt!.total, metric, design }, state.missions.m08?.attempts ?? 0);
    setAb(r);
    setStep(2);
  };

  const interpretations: DecisionOption[] = ab ? [
    ab.significant
      ? { id: 'scale', label: `Declarar ganadora a ${ab.winner} y escalarla`, score: 100, why: `la diferencia es estadísticamente significativa (p = ${dec(ab.pValue, 3)})`, worksIf: 'la métrica medida es la que importa al negocio', risk: 'el resultado vale para este público; en otro segmento puede cambiar' }
      : { id: 'scale', label: `Declarar ganadora a la que tiene más ${ab.metric === 'orders' ? 'pedidos' : ab.metric}`, score: 25, why: 'hay una diferencia visible en los números', worksIf: 'la diferencia no fuera ruido, pero p = ' + dec(ab.pValue, 2), risk: 'escalar algo que ganó por suerte y sacar conclusiones falsas' },
    ab.significant
      ? { id: 'more', label: 'Seguir testeando antes de decidir', score: 55, why: 'querés más certeza', worksIf: 'el costo de equivocarte fuera muy alto', risk: 'gastar presupuesto en confirmar algo ya confirmado mientras la ganadora podría estar vendiendo' }
      : { id: 'more', label: 'No declarar ganador: seguir el test con más volumen', score: 100, why: `la diferencia no es significativa (p = ${dec(ab.pValue, 2)}): puede ser azar`, worksIf: 'aumentás presupuesto o días hasta tener suficientes conversiones', risk: 'tarda más; mientras tanto seguís con incertidumbre' },
    { id: 'mix', label: 'Combinar los dos mensajes en uno', score: 35, why: 'parece quedarse con lo mejor de ambos', worksIf: 'lo tratás como una nueva variante C a testear', risk: 'un mensaje con dos ideas suele ser más débil que cada una por separado' },
  ] : [];

  const finish = () => {
    const interpScore = interpretations.find((i) => i.id === interp)?.score ?? 0;
    const base = (designOpt!.points + metricOpt!.points + budgetOpt!.points + hyp.points) / 95 * 85;
    const score = Math.round(base + interpScore * 0.15);
    const breakdown: Breakdown[] = [
      { label: 'Diseño del test', points: designOpt!.points, max: 30 },
      { label: 'Métrica', points: metricOpt!.points, max: 25 },
      { label: 'Volumen (presupuesto)', points: budgetOpt!.points, max: 20 },
      { label: 'Calidad de la hipótesis', points: hyp.points, max: 20 },
      { label: 'Interpretación', points: interpScore * 0.15, max: 15 },
    ];
    const outcome = completeMission('m08', score, { design, metric, audience, budget, predicted, hypothesis, winner: ab?.winner });
    setResult({ score, outcome, breakdown });
    setStep(4);
  };

  if (result && ab) {
    return (
      <MissionShell id="m08" steps={STEPS} step={4}>
        <MissionComplete id="m08" score={result.score} outcome={result.outcome} breakdown={result.breakdown} onRetry={() => { setResult(null); setAb(null); setStep(0); setInterp(''); setInterpRevealed(false); }}>
          <Card className="p-5">
            <p className="label mb-2">Tu hipótesis</p>
            <p className="text-[15px] italic text-ink-200">"{hypothesis}"</p>
            <p className="mt-3 text-sm text-ink-400">
              Predijiste que ganaba <strong className="text-ink-100">{predicted}</strong>.{' '}
              {ab.winner === 'none' ? 'El test no alcanzó significancia: ni confirma ni refuta tu hipótesis. Eso también es un aprendizaje.' : ab.winner === predicted ? 'Los datos respaldan tu hipótesis (para este público).' : `Los datos favorecieron a ${ab.winner}. Una hipótesis refutada no es un fracaso: es exactamente para lo que sirve testear.`}
            </p>
            <p className="mt-3 text-xs text-ink-500">Dato oculto del simulador: en familias, "Hoy no cocines" vende más aunque reciba menos clics; en estudiantes, la oferta concreta gana. El ganador depende del público.</p>
          </Card>
        </MissionComplete>
      </MissionShell>
    );
  }

  return (
    <MissionShell id="m08" steps={STEPS} step={step}>
      {step === 0 && (
        <div className="space-y-4 animate-rise">
          <div className="grid gap-3 sm:grid-cols-2">
            {(['A', 'B'] as const).map((k) => (
              <Card key={k} className="p-5">
                <Pill tone={k === 'A' ? 'cheese' : 'ember'}>Variante {k}</Pill>
                <p className="mt-3 font-display text-xl font-semibold">"{AB_VARIANTS[k].title}"</p>
                <p className="mt-1 text-sm text-ink-400">{AB_VARIANTS[k].angle}</p>
              </Card>
            ))}
          </div>
          <Group title="¿Cómo diseñás el test?">{AB_DESIGNS.map((d) => <OptionCard key={d.id} compact selected={design === d.id} onClick={() => setDesign(d.id)} title={d.label} detail={d.detail} />)}</Group>
          <Group title="¿Qué métrica decide al ganador?">{AB_METRICS.map((m) => <OptionCard key={m.id} compact selected={metric === m.id} onClick={() => setMetric(m.id)} title={m.label} />)}</Group>
          <Group title="¿A qué público se lo mostrás?">{AB_AUDIENCES.map((a) => <OptionCard key={a.id} compact selected={audience === a.id} onClick={() => setAudience(a.id)} title={a.label} />)}</Group>
          <Group title="¿Cuánto presupuesto le das?">{AB_BUDGETS.map((b) => <OptionCard key={b.id} compact selected={budget === b.id} onClick={() => setBudget(b.id)} title={b.label} />)}</Group>
          {designOpt && <ChoiceRationale label={designOpt.label} why={designOpt.why} worksIf={designOpt.worksIf} risk={designOpt.risk} />}
          <div className="flex justify-end"><Button disabled={!design || !metric || !audience || !budget} onClick={() => setStep(1)}>Formular hipótesis <ArrowRight className="size-4" /></Button></div>
        </div>
      )}

      {step === 1 && (
        <Card className="p-5 sm:p-6 animate-rise">
          <p className="font-display text-xl font-semibold">Tu hipótesis, antes de ver datos</p>
          <p className="mt-1 text-sm text-ink-400">Escribirla antes evita el sesgo de "ya lo sabía" cuando aparecen los resultados.</p>
          <p className="mt-5 text-sm font-medium text-ink-200">¿Qué variante creés que va a ganar?</p>
          <div className="mt-2 grid grid-cols-2 gap-2.5">
            {(['A', 'B'] as const).map((k) => <OptionCard key={k} compact selected={predicted === k} onClick={() => setPredicted(k)} title={`Variante ${k}`} detail={AB_VARIANTS[k].title} />)}
          </div>
          <div className="mt-5">
            <Field label="Hipótesis" hint="Creo que… porque…">
              <textarea className="input min-h-28" value={hypothesis} onChange={(e) => setHypothesis(e.target.value)} placeholder={`Creo que ${predicted || 'B'} va a generar más pedidos en familias porque…`} />
            </Field>
            <ul className="mt-2 grid gap-1 sm:grid-cols-2">
              {hyp.checks.map((c) => <li key={c.label} className={cx('flex items-center gap-1.5 text-xs', c.ok ? 'text-basil-400' : 'text-ink-500')}>{c.ok ? <Check className="size-3.5" /> : <Circle className="size-3" />}{c.label}</li>)}
            </ul>
          </div>
          <div className="mt-5 flex justify-between gap-2">
            <Button variant="secondary" onClick={() => setStep(0)}>Volver</Button>
            <Button disabled={!predicted || hypothesis.trim().length < 15} onClick={run}><FlaskConical className="size-4" /> Correr experimento</Button>
          </div>
        </Card>
      )}

      {step === 2 && ab && (
        <div className="space-y-4 animate-rise">
          <AbResultCard ab={ab} />
          <div className="flex justify-end"><Button onClick={() => setStep(3)}>Interpretar <ArrowRight className="size-4" /></Button></div>
        </div>
      )}

      {step === 3 && ab && (
        <Card className="p-5 sm:p-6 animate-rise">
          <p className="font-display text-xl font-semibold">¿Qué hacés con este resultado?</p>
          <p className="mt-1 text-sm text-ink-400">p-valor = {dec(ab.pValue, 3)} · {ab.significant ? 'significativo (p < 0,05)' : 'no significativo'}</p>
          <div className="mt-5 space-y-2.5">
            {interpretations.map((o) => <OptionCard key={o.id} disabled={interpRevealed} selected={interp === o.id} onClick={() => setInterp(o.id)} title={o.label} />)}
          </div>
          {interpRevealed && <DecisionFeedback className="mt-5" option={interpretations.find((i) => i.id === interp)!} all={interpretations} />}
          <div className="mt-5 flex justify-end">
            {!interpRevealed ? <Button disabled={!interp} onClick={() => setInterpRevealed(true)}>Confirmar</Button> : <Button onClick={finish}>Ver evaluación <ArrowRight className="size-4" /></Button>}
          </div>
        </Card>
      )}
    </MissionShell>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="p-4 sm:p-5">
      <p className="mb-3 font-semibold">{title}</p>
      <div className="grid gap-2 sm:grid-cols-2">{children}</div>
    </Card>
  );
}
