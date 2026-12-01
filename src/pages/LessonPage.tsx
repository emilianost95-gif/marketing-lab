import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, KeyRound, Sandwich } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useProgress } from '../context/ProgressContext';
import { LESSONS, lessonById } from '../data/lessons';
import { missionById } from '../data/progression';
import { Card, Pill } from '../components/ui/Primitives';
import { ButtonLink } from '../components/ui/Button';
import { DecisionQuiz } from '../components/mission/DecisionQuiz';

export default function LessonPage() {
  const { id = '' } = useParams();
  const lesson = lessonById(id);
  const { state, completeLesson } = useProgress();
  const [finished, setFinished] = useState(false);

  useEffect(() => { setFinished(false); window.scrollTo({ top: 0 }); }, [id]);
  if (!lesson) return <Navigate to="/aprender" replace />;

  const prev = LESSONS.find((l) => l.order === lesson.order - 1);
  const next = LESSONS.find((l) => l.order === lesson.order + 1);
  const mission = lesson.missionId ? missionById(lesson.missionId) : undefined;
  const done = state.lessons[lesson.id];

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/aprender" className="mb-5 inline-flex items-center gap-1.5 text-sm text-ink-400 hover:text-ink-100"><ArrowLeft className="size-4" /> Aprender</Link>

      <header className="mb-6 animate-rise">
        <div className="flex flex-wrap items-center gap-2">
          <span className="num rounded-md bg-white/[0.06] px-2 py-0.5 text-xs text-ink-300">LECCIÓN {String(lesson.order).padStart(2, '0')}/16</span>
          {done && <Pill tone="basil">Completada · {done.score} pts</Pill>}
        </div>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">{lesson.title}</h1>
        <p className="mt-1 text-lg text-ink-300">{lesson.tagline}</p>
      </header>

      <div className="space-y-4">
        <Card className="p-5 sm:p-6">
          <p className="label mb-3">Explicación</p>
          <div className="space-y-3 text-[15px] leading-relaxed text-ink-200">
            {lesson.explanation.map((p, i) => <p key={i}>{p}</p>)}
          </div>
        </Card>

        <Card className="border-cheese-400/15 p-5 sm:p-6">
          <p className="label mb-3 flex items-center gap-2 text-cheese-400"><Sandwich className="size-3.5" /> {lesson.example.title}</p>
          <p className="text-[15px] leading-relaxed text-ink-200">{lesson.example.body}</p>
        </Card>

        <div className="flex gap-3 rounded-2xl border border-ember-500/25 bg-ember-500/[0.06] p-4">
          <KeyRound className="mt-0.5 size-5 shrink-0 text-ember-400" />
          <div>
            <p className="label text-ember-300">Idea clave</p>
            <p className="mt-1 font-medium text-ink-100">{lesson.keyIdea}</p>
          </div>
        </div>

        <div className="pt-2">
          <p className="label mb-3">Ejercicio · tu decisión</p>
          {!finished ? (
            <DecisionQuiz
              key={lesson.id}
              questions={[lesson.exercise]}
              finishLabel="Completar lección"
              onFinish={(answers) => {
                const opt = lesson.exercise.options.find((o) => o.id === answers[lesson.exercise.id])!;
                completeLesson(lesson.id, opt.score, opt.id);
                setFinished(true);
              }}
            />
          ) : (
            <Card className="p-5 text-center animate-rise">
              <p className="font-display text-lg font-semibold">Lección registrada</p>
              <p className="mt-1 text-sm text-ink-400">
                {mission ? <>Este concepto se pone a prueba en la <strong className="text-ink-200">Misión {mission.number} — {mission.title}</strong>.</> : 'Seguí con la próxima lección.'}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {mission && <ButtonLink to={`/misiones/${mission.id}`}>Ir a la misión <ArrowRight className="size-4" /></ButtonLink>}
                {next && <ButtonLink variant="secondary" to={`/aprender/${next.id}`}>Siguiente lección</ButtonLink>}
              </div>
            </Card>
          )}
        </div>

        <nav className="flex justify-between border-t border-white/[0.06] pt-5 text-sm">
          {prev ? <Link to={`/aprender/${prev.id}`} className="flex items-center gap-1.5 text-ink-400 hover:text-ink-100"><ArrowLeft className="size-4" />{prev.title}</Link> : <span />}
          {next ? <Link to={`/aprender/${next.id}`} className="flex items-center gap-1.5 text-ink-400 hover:text-ink-100">{next.title}<ArrowRight className="size-4" /></Link> : <span />}
        </nav>
      </div>
    </div>
  );
}
