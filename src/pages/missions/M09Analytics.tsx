import { useState } from 'react';
import { MissionShell } from '../../components/mission/MissionShell';
import { MissionComplete, type Breakdown } from '../../components/mission/MissionComplete';
import { DecisionQuiz } from '../../components/mission/DecisionQuiz';
import { DecisionFeedback } from '../../components/mission/DecisionFeedback';
import { AnalyticsDashboard, type Period } from '../../components/sim/AnalyticsDashboard';
import { useProgress, type CompletionOutcome } from '../../context/ProgressContext';
import type { DecisionQuestion } from '../../types';

const STEPS = ['Explorar datos', 'Interpretar', 'Evaluación'];

const QUESTIONS: DecisionQuestion[] = [
  {
    id: 'promo', prompt: 'Durante la "Promo 2x1" (ver franja en el gráfico de 90 días) subieron los pedidos. ¿Qué pasó realmente?',
    context: 'Mirá juntos Pedidos, Ticket promedio y Clientes nuevos en esas semanas.',
    options: [
      { id: 'a', label: 'Fue un éxito: más pedidos = más negocio', score: 20, why: 'los pedidos son la métrica más visible', worksIf: 'el ticket se hubiera mantenido', risk: 'ignorar que el ticket cayó: ventas crecen mucho menos que pedidos y el margen se achica' },
      { id: 'b', label: 'Subieron pedidos y clientes nuevos, pero cayó el ticket y bajó la proporción de recurrentes', score: 95, why: 'leés varias métricas a la vez y ves el costo oculto de la promo', worksIf: 'después medís cuántos de esos nuevos vuelven sin promo', risk: 'ninguno: es una lectura completa' },
      { id: 'c', label: 'Fracasó: el ticket bajó', score: 45, why: 'el ticket es una señal de rentabilidad', worksIf: 'la promo no hubiera traído clientes nuevos', risk: 'descartar un canal de captación que puede servir si se diseña mejor' },
    ],
  },
  {
    id: 'whatsapp', prompt: 'En la etapa "WhatsApp ordenado" la inversión en ads casi no cambió. ¿Cómo explicás que subieran las ventas?',
    options: [
      { id: 'a', label: 'Suerte o estacionalidad', score: 30, why: 'las ventas fluctúan naturalmente', worksIf: 'el cambio fuera chico y sin causa posible', risk: 'no aprender de lo que funcionó: sube la conversión, el ticket y la recompra a la vez' },
      { id: 'b', label: 'Mejoró la conversión: la misma gente, mejor atendida, compra más y vuelve', score: 95, why: 'conectás el cambio operativo con las métricas que se movieron (conversión, ticket, recurrentes)', worksIf: 'se mantiene el proceso en el tiempo', risk: 'confundir correlación con causalidad si no se registran otras variables' },
      { id: 'c', label: 'Los anuncios empezaron a funcionar solos', score: 25, why: 'los anuncios maduran con el tiempo', worksIf: 'el ROAS hubiera subido sin cambios en la conversión', risk: 'atribuir a la publicidad una mejora que vino de la operación' },
    ],
  },
  {
    id: 'cac', prompt: 'Si comparás 90 días contra los 90 anteriores, ¿qué métrica te preocupa más vigilar?',
    options: [
      { id: 'a', label: 'Likes en Instagram', score: 10, why: 'son visibles', worksIf: 'el objetivo fuera awareness', risk: 'no aparece en el dashboard por algo: no explica ventas' },
      { id: 'b', label: 'CAC frente al ticket y la recompra', score: 92, why: 'decide si captar clientes es rentable a largo plazo', worksIf: 'lo comparás con el valor de vida del cliente', risk: 'requiere datos de recompra confiables' },
      { id: 'c', label: 'Solo las ventas totales', score: 45, why: 'es el resultado final', worksIf: 'como resumen', risk: 'las ventas pueden crecer mientras la rentabilidad se deteriora' },
    ],
  },
];

export default function M09Analytics() {
  const { completeMission } = useProgress();
  const [step, setStep] = useState(0);
  const [period, setPeriod] = useState<Period>('90');
  const [result, setResult] = useState<{ score: number; answers: Record<string, string>; outcome: CompletionOutcome } | null>(null);

  const finish = (answers: Record<string, string>) => {
    const scores = QUESTIONS.map((q) => q.options.find((o) => o.id === answers[q.id])?.score ?? 0);
    const explored = 10; // bonus por explorar el dashboard antes de responder
    const score = Math.min(100, Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 0.9 + explored));
    const outcome = completeMission('m09', score, { answers });
    setResult({ score, answers, outcome });
    setStep(2);
  };

  if (result) {
    const breakdown: Breakdown[] = QUESTIONS.map((q, i) => ({ label: `Lectura ${i + 1}`, points: q.options.find((o) => o.id === result.answers[q.id])?.score ?? 0, max: 100 }));
    return (
      <MissionShell id="m09" steps={STEPS} step={2}>
        <MissionComplete id="m09" score={result.score} outcome={result.outcome} breakdown={breakdown} onRetry={() => { setResult(null); setStep(0); }}>
          <div className="space-y-3">
            {QUESTIONS.map((q) => (
              <div key={q.id}>
                <p className="mb-2 text-sm font-medium text-ink-300">{q.prompt}</p>
                <DecisionFeedback option={q.options.find((o) => o.id === result.answers[q.id])!} all={q.options} />
              </div>
            ))}
          </div>
        </MissionComplete>
      </MissionShell>
    );
  }

  return (
    <MissionShell id="m09" steps={STEPS} step={step}>
      {step === 0 && (
        <div className="space-y-5 animate-rise">
          <p className="text-ink-300">Estos son los datos de Ñamfri de los últimos 90 días. Hubo dos cambios importantes: una promo 2x1 y un reordenamiento de la atención por WhatsApp. Explorá los períodos y los gráficos: vas a tener que explicar qué pasó.</p>
          <AnalyticsDashboard period={period} onPeriod={setPeriod} />
          <div className="flex justify-end">
            <button onClick={() => { setPeriod('90'); setStep(1); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="rounded-xl bg-ember-500 px-4 py-2.5 text-sm font-semibold text-ink-950 transition hover:bg-ember-400">Ya lo analicé: interpretar</button>
          </div>
        </div>
      )}
      {step === 1 && (
        <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
          <DecisionQuiz questions={QUESTIONS} onFinish={finish} />
          <div><AnalyticsDashboard compact period={period} onPeriod={setPeriod} /></div>
        </div>
      )}
    </MissionShell>
  );
}
