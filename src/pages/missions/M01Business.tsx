import { useState } from 'react';
import { MissionShell } from '../../components/mission/MissionShell';
import { DecisionQuiz } from '../../components/mission/DecisionQuiz';
import { MissionComplete, type Breakdown } from '../../components/mission/MissionComplete';
import { DecisionFeedback } from '../../components/mission/DecisionFeedback';
import { Card } from '../../components/ui/Primitives';
import { BusinessBrief } from '../../components/mission/BusinessBrief';
import { useProgress, type CompletionOutcome } from '../../context/ProgressContext';
import { M01_QUESTIONS } from '../../data/missionContent';

const STEPS = ['Producto', 'Comprador', 'Problema', 'Diferencial', 'Objetivo', 'Evaluación'];

export default function M01Business() {
  const { completeMission } = useProgress();
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<{ score: number; answers: Record<string, string>; outcome: CompletionOutcome } | null>(null);
  const [run, setRun] = useState(0);

  const finish = (answers: Record<string, string>) => {
    const scores = M01_QUESTIONS.map((q) => q.options.find((o) => o.id === answers[q.id])?.score ?? 0);
    const score = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    const outcome = completeMission('m01', score, { answers });
    setResult({ score, answers, outcome });
    setStep(5);
  };

  const breakdown: Breakdown[] = result
    ? M01_QUESTIONS.map((q, i) => ({ label: STEPS[i], points: q.options.find((o) => o.id === result.answers[q.id])?.score ?? 0, max: 100 }))
    : [];

  return (
    <MissionShell id="m01" steps={STEPS} step={step}>
      {!result ? (
        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <DecisionQuiz key={run} questions={M01_QUESTIONS} onStep={setStep} onFinish={finish} />
          <BusinessBrief />
        </div>
      ) : (
        <MissionComplete id="m01" score={result.score} outcome={result.outcome} breakdown={breakdown} onRetry={() => { setResult(null); setStep(0); setRun((r) => r + 1); }}>
          <Card className="p-5">
            <p className="label mb-1">Diagnóstico</p>
            <p className="text-sm leading-relaxed text-ink-300">
              {result.score >= 80
                ? 'Leíste bien el caso: Ñamfri no tiene un problema de visibilidad sino de conversión. Tiene un producto diferenciado y el objetivo correcto es convertir el interés en pedidos directos.'
                : 'Hay piezas del diagnóstico que conviene revisar. La pista más importante del caso: mucha gente conoce Ñamfri, pero pocos compran. Eso apunta a conversión, no a alcance.'}
            </p>
          </Card>
          <div className="space-y-3">
            {M01_QUESTIONS.map((q) => {
              const o = q.options.find((x) => x.id === result.answers[q.id]);
              return o ? (
                <div key={q.id}>
                  <p className="mb-2 text-sm font-medium text-ink-300">{q.prompt}</p>
                  <DecisionFeedback option={o} all={q.options} />
                </div>
              ) : null;
            })}
          </div>
        </MissionComplete>
      )}
    </MissionShell>
  );
}
