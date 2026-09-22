import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { DecisionQuestion } from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Primitives';
import { OptionCard } from './OptionCard';
import { DecisionFeedback } from './DecisionFeedback';

/**
 * Secuencia de decisiones con feedback razonado después de cada una.
 * Se usa en misiones de diagnóstico y en las lecciones.
 */
export function DecisionQuiz({ questions, onFinish, finishLabel = 'Ver evaluación', onStep }: {
  questions: DecisionQuestion[];
  onFinish: (answers: Record<string, string>) => void;
  finishLabel?: string;
  onStep?: (i: number) => void;
}) {
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [revealed, setRevealed] = useState(false);
  const q = questions[i];
  const chosen = q.options.find((o) => o.id === answers[q.id]);
  const isLast = i === questions.length - 1;

  const next = () => {
    if (isLast) return onFinish(answers);
    setI(i + 1);
    setRevealed(false);
    onStep?.(i + 1);
  };

  return (
    <Card className="p-5 sm:p-6" key={q.id}>
      <p className="label">Pregunta {i + 1} de {questions.length}</p>
      <h3 className="mt-2 font-display text-xl font-semibold leading-snug">{q.prompt}</h3>
      {q.context && <p className="mt-2 text-sm text-ink-400">{q.context}</p>}

      <div className="mt-5 space-y-2.5">
        {q.options.map((o) => (
          <OptionCard
            key={o.id}
            selected={answers[q.id] === o.id}
            disabled={revealed}
            onClick={() => setAnswers((a) => ({ ...a, [q.id]: o.id }))}
            title={o.label}
            detail={o.detail}
          />
        ))}
      </div>

      {revealed && chosen && <DecisionFeedback option={chosen} all={q.options} className="mt-5" />}

      <div className="mt-5 flex justify-end">
        {!revealed ? (
          <Button disabled={!chosen} onClick={() => setRevealed(true)}>Confirmar decisión</Button>
        ) : (
          <Button onClick={next}>{isLast ? finishLabel : 'Siguiente'} <ArrowRight className="size-4" /></Button>
        )}
      </div>
    </Card>
  );
}
