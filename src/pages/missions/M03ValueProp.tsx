import { useMemo, useState } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import { MissionShell } from '../../components/mission/MissionShell';
import { MissionComplete, type Breakdown } from '../../components/mission/MissionComplete';
import { DecisionFeedback } from '../../components/mission/DecisionFeedback';
import { OptionCard } from '../../components/mission/OptionCard';
import { Button } from '../../components/ui/Button';
import { Card, Field } from '../../components/ui/Primitives';
import { useProgress, type CompletionOutcome } from '../../context/ProgressContext';
import { useDraft } from '../../hooks/useDraft';
import type { DecisionOption } from '../../types';
import { cx } from '../../utils/format';

const STEPS = ['Propuesta', 'Análisis', 'Tono de marca', 'Evaluación'];

interface VP { audience: string; problem: string; solution: string; competition: string; differentiator: string }
const EMPTY: VP = { audience: '', problem: '', solution: '', competition: '', differentiator: '' };

const FIELDS: { key: keyof VP; label: string; prefix: string; placeholder: string; ideas: string[] }[] = [
  { key: 'audience', label: 'Público', prefix: 'Para', placeholder: 'familias del centro', ideas: ['familias del sector centro', 'profesionales que trabajan hasta tarde', 'grupos de estudiantes'] },
  { key: 'problem', label: 'Problema / necesidad', prefix: 'que necesitan', placeholder: 'resolver la cena del viernes sin cocinar', ideas: ['resolver la cena sin cocinar ni arriesgarse', 'darse un gusto que valga lo que cuesta', 'una cena para compartir sin gastar de más'] },
  { key: 'solution', label: 'Solución', prefix: 'Ñamfri Burgers ofrece', placeholder: 'smash burgers recién hechas en tu puerta en 35 min', ideas: ['smash burgers recién hechas en tu puerta en 35 minutos', 'burgers caseras con pedido en un solo mensaje de WhatsApp'] },
  { key: 'competition', label: 'Competencia', prefix: 'a diferencia de', placeholder: 'las cadenas y las apps de delivery', ideas: ['las cadenas de carne congelada', 'las apps donde la burger llega tibia en 60 minutos', 'las hamburgueserías de barrio'] },
  { key: 'differentiator', label: 'Diferenciador', prefix: 'porque', placeholder: 'molemos la carne cada mañana y horneamos nuestro pan', ideas: ['molemos la carne cada mañana y horneamos nuestro pan brioche, con delivery propio', 'tenemos delivery propio en un radio de 4 km'] },
];

const GENERIC = /(mejor|rica|rico|deliciosa|calidad|amor|pasi[oó]n|excelente|incre[ií]ble|única)/i;
const CONCRETE = /(smash|molid|brioche|plancha|vacuno|casero|35|min|propio|artesanal|4 km|tocino|cheddar)/i;
const SEGMENT = /(familia|estudiante|profesional|oficina|pareja|joven|padre|madre|trabajador|vecino)/i;
const NEED = /(cocinar|cena|tiempo|r[aá]pid|hambre|viernes|gusto|compartir|noche|cansad|resolver)/i;
const COMPETITOR = /(cadena|app|delivery|hamburgueser[ií]a|industrial|congelad|mcdonald|burger king)/i;

function analyze(vp: VP) {
  const sentence = `Para ${vp.audience} que necesitan ${vp.problem}, Ñamfri Burgers ofrece ${vp.solution}, a diferencia de ${vp.competition}, porque ${vp.differentiator}.`;
  const len = sentence.length;
  const filled = Object.values(vp).every((v) => v.trim().length >= 3);

  const clarity = { score: 0, notes: [] as string[] };
  if (filled) clarity.score += 10; else clarity.notes.push('Faltan piezas del enunciado.');
  if (len >= 90 && len <= 240) clarity.score += 10; else clarity.notes.push(len < 90 ? 'Muy escueta: le falta contexto.' : 'Muy larga: no se entiende en 5 segundos.');
  if ((sentence.match(/,/g) ?? []).length <= 6) clarity.score += 5; else clarity.notes.push('Demasiadas comas: hay ideas de más.');

  const diff = { score: 0, notes: [] as string[] };
  if (CONCRETE.test(vp.differentiator)) diff.score += 15; else diff.notes.push('El diferenciador no nombra algo concreto (carne molida hoy, pan propio, 35 min…).');
  if (!GENERIC.test(vp.differentiator)) diff.score += 5; else diff.notes.push('Usa palabras que cualquier hamburguesería puede decir ("mejor", "calidad").');
  if (COMPETITOR.test(vp.competition)) diff.score += 5; else diff.notes.push('La competencia es vaga: nombrá contra qué alternativa competís.');

  const rel = { score: 0, notes: [] as string[] };
  if (SEGMENT.test(vp.audience) && !/todos|todo el mundo|cualquiera/i.test(vp.audience)) rel.score += 12; else rel.notes.push('El público no es un segmento concreto.');
  if (NEED.test(vp.problem)) rel.score += 13; else rel.notes.push('El problema no conecta con una situación real del cliente.');

  const spec = { score: 0, notes: [] as string[] };
  const numbers = (sentence.match(/\d+/g) ?? []).length;
  if (numbers >= 1) spec.score += 12; else spec.notes.push('Sin ningún número: los datos hacen creíble una promesa.');
  if (numbers >= 2) spec.score += 5;
  if (CONCRETE.test(vp.solution)) spec.score += 8; else spec.notes.push('La solución podría ser más específica.');

  return { sentence, clarity, diff, rel, spec, total: clarity.score + diff.score + rel.score + spec.score };
}

const TONES: DecisionOption[] = [
  { id: 'warm', label: 'Cercano y directo, con humor sutil', detail: '"Hoy no cocinás. Nosotros sí, desde las 8 de la mañana."', score: 92, why: 'combina confianza con personalidad, sin perder la seriedad del oficio', worksIf: 'se mantiene igual en redes, caja y WhatsApp', risk: 'el humor mal dosificado puede sonar forzado' },
  { id: 'luxury', label: 'Gourmet y sofisticado', detail: '"Una experiencia gastronómica de autor, a la parrilla."', score: 55, why: 'refuerza la calidad premium', worksIf: 'el público principal fuera foodie de alto poder adquisitivo', risk: 'aleja a familias y estudiantes: suena caro y distante para un delivery' },
  { id: 'hype', label: 'Explosivo, lleno de mayúsculas y emojis', detail: '"¡¡¡LA MEJOR BURGER 🔥🔥🍔 PEDÍ YAAA!!!"', score: 20, why: 'llama la atención', worksIf: 'la marca fuera de comida rápida barata', risk: 'choca con el posicionamiento artesanal y se percibe como spam' },
];

export default function M03ValueProp() {
  const { completeMission } = useProgress();
  const [step, setStep] = useState(0);
  const [vp, setVp] = useDraft<VP>('m03-vp', EMPTY);
  const [tone, setTone] = useState('');
  const [toneRevealed, setToneRevealed] = useState(false);
  const [result, setResult] = useState<{ score: number; outcome: CompletionOutcome; breakdown: Breakdown[] } | null>(null);
  const a = useMemo(() => analyze(vp), [vp]);
  const filled = Object.values(vp).every((v) => v.trim().length >= 3);
  const toneOpt = TONES.find((t) => t.id === tone);

  const finish = () => {
    const toneScore = toneOpt ? Math.round(toneOpt.score * 0.2) : 0;
    const score = Math.round(a.total * 0.8 + toneScore);
    const breakdown: Breakdown[] = [
      { label: 'Claridad', points: a.clarity.score * 0.8, max: 20, note: a.clarity.notes[0] },
      { label: 'Diferenciación', points: a.diff.score * 0.8, max: 20, note: a.diff.notes[0] },
      { label: 'Relevancia', points: a.rel.score * 0.8, max: 20, note: a.rel.notes[0] },
      { label: 'Especificidad', points: a.spec.score * 0.8, max: 20, note: a.spec.notes[0] },
      { label: 'Tono de marca', points: toneScore, max: 20 },
    ];
    const outcome = completeMission('m03', score, { sentence: a.sentence, tone });
    setResult({ score, outcome, breakdown });
    setStep(3);
  };

  if (result) {
    return (
      <MissionShell id="m03" steps={STEPS} step={3}>
        <MissionComplete id="m03" score={result.score} outcome={result.outcome} breakdown={result.breakdown} onRetry={() => { setResult(null); setStep(0); setTone(''); setToneRevealed(false); }}>
          <Card className="p-5">
            <p className="label mb-2">Tu propuesta</p>
            <p className="text-[15px] leading-relaxed text-ink-100">"{a.sentence}"</p>
            <p className="label mb-2 mt-5">Versión de referencia (no la única válida)</p>
            <p className="text-[15px] leading-relaxed text-ink-300">"Para familias del centro que quieren resolver la cena del viernes sin cocinar ni arriesgarse, Ñamfri Burgers ofrece smash burgers recién hechas en tu puerta en 35 minutos, a diferencia de las cadenas y apps donde llegan tibias y aplastadas en una hora, porque molemos la carne cada mañana, horneamos nuestro pan brioche y tenemos delivery propio en 4 km."</p>
            <p className="mt-3 text-xs text-ink-500">Por qué funciona: nombra un segmento y un momento (viernes), promete algo medible (35 min), contrasta con una alternativa concreta y respalda con pruebas (carne molida en el día, pan propio, delivery propio).</p>
          </Card>
        </MissionComplete>
      </MissionShell>
    );
  }

  return (
    <MissionShell id="m03" steps={STEPS} step={step}>
      {step === 0 && (
        <div className="grid gap-5 lg:grid-cols-[1fr_360px] animate-rise">
          <Card className="p-5 sm:p-6">
            <p className="font-display text-xl font-semibold">Escribí la propuesta de valor</p>
            <p className="mt-1 text-sm text-ink-400">Completá cada pieza. Podés tocar una idea para usarla como punto de partida y editarla.</p>
            <div className="mt-5 space-y-5">
              {FIELDS.map((f) => (
                <Field key={f.key} label={`${f.prefix} [${f.label.toLowerCase()}]`}>
                  <input className="input" value={vp[f.key]} placeholder={f.placeholder} onChange={(e) => setVp({ ...vp, [f.key]: e.target.value })} />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {f.ideas.map((idea) => (
                      <button key={idea} type="button" onClick={() => setVp({ ...vp, [f.key]: idea })} className="rounded-full border border-white/[0.08] px-2.5 py-1 text-[11px] text-ink-400 transition hover:border-white/20 hover:text-ink-200">{idea}</button>
                    ))}
                  </div>
                </Field>
              ))}
            </div>
          </Card>
          <div className="space-y-4 lg:sticky lg:top-6 lg:h-fit">
            <Card className="p-5">
              <p className="label mb-2">Vista previa</p>
              <p className="text-[15px] leading-relaxed">
                <span className="text-ink-500">Para </span><span className={cx(vp.audience ? 'text-ink-100' : 'text-ink-600')}>{vp.audience || '[público]'}</span>
                <span className="text-ink-500"> que necesitan </span><span className={cx(vp.problem ? 'text-ink-100' : 'text-ink-600')}>{vp.problem || '[problema]'}</span>
                <span className="text-ink-500">, Ñamfri Burgers ofrece </span><span className={cx(vp.solution ? 'text-ember-300' : 'text-ink-600')}>{vp.solution || '[solución]'}</span>
                <span className="text-ink-500">, a diferencia de </span><span className={cx(vp.competition ? 'text-ink-100' : 'text-ink-600')}>{vp.competition || '[competencia]'}</span>
                <span className="text-ink-500">, porque </span><span className={cx(vp.differentiator ? 'text-ink-100' : 'text-ink-600')}>{vp.differentiator || '[diferenciador]'}</span>.
              </p>
              <p className="num mt-3 text-xs text-ink-500">{a.sentence.length} caracteres</p>
            </Card>
            <Button className="w-full" disabled={!filled} onClick={() => setStep(1)}>Analizar propuesta <ArrowRight className="size-4" /></Button>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4 animate-rise">
          <Card className="p-5"><p className="text-[15px] leading-relaxed">"{a.sentence}"</p></Card>
          <div className="grid gap-3 sm:grid-cols-2">
            {([['Claridad', a.clarity, '¿Se entiende en 5 segundos?'], ['Diferenciación', a.diff, '¿La competencia podría decir lo mismo?'], ['Relevancia', a.rel, '¿Le importa al cliente elegido?'], ['Especificidad', a.spec, '¿Hay pruebas y datos concretos?']] as const).map(([name, d, q]) => (
              <Card key={name} className="p-4">
                <div className="flex items-center justify-between"><p className="font-semibold">{name}</p><p className="num text-sm">{d.score}/25</p></div>
                <p className="text-xs text-ink-500">{q}</p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]"><div className={cx('h-full rounded-full', d.score >= 20 ? 'bg-basil-500' : d.score >= 12 ? 'bg-cheese-400' : 'bg-ember-500')} style={{ width: `${(d.score / 25) * 100}%` }} /></div>
                <ul className="mt-3 space-y-1 text-xs">
                  {d.notes.length === 0 ? <li className="flex gap-1.5 text-basil-400"><Check className="size-3.5" /> Sin observaciones.</li> : d.notes.map((n) => <li key={n} className="flex gap-1.5 text-ink-300"><X className="mt-0.5 size-3 shrink-0 text-ember-400" />{n}</li>)}
                </ul>
              </Card>
            ))}
          </div>
          <div className="flex justify-between gap-2">
            <Button variant="secondary" onClick={() => setStep(0)}>Mejorar la propuesta</Button>
            <Button onClick={() => setStep(2)}>Seguir: tono de marca <ArrowRight className="size-4" /></Button>
          </div>
        </div>
      )}

      {step === 2 && (
        <Card className="p-5 sm:p-6 animate-rise">
          <p className="label">Branding</p>
          <p className="mt-1 font-display text-xl font-semibold">¿Con qué tono le habla Ñamfri a su cliente?</p>
          <p className="mt-1 text-sm text-ink-400">La propuesta dice qué prometés; el tono dice cómo suena la marca en cada punto de contacto.</p>
          <div className="mt-5 space-y-2.5">
            {TONES.map((t) => <OptionCard key={t.id} disabled={toneRevealed} selected={tone === t.id} onClick={() => setTone(t.id)} title={t.label} detail={t.detail} />)}
          </div>
          {toneRevealed && toneOpt && <DecisionFeedback option={toneOpt} all={TONES} className="mt-5" />}
          <div className="mt-5 flex justify-end">
            {!toneRevealed ? <Button disabled={!tone} onClick={() => setToneRevealed(true)}>Confirmar</Button> : <Button onClick={finish}>Ver evaluación <ArrowRight className="size-4" /></Button>}
          </div>
        </Card>
      )}
    </MissionShell>
  );
}
