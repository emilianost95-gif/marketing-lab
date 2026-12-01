import { useMemo, useState } from 'react';
import { ArrowRight, UserRound } from 'lucide-react';
import { MissionShell } from '../../components/mission/MissionShell';
import { MissionComplete, type Breakdown } from '../../components/mission/MissionComplete';
import { OptionCard } from '../../components/mission/OptionCard';
import { Button } from '../../components/ui/Button';
import { Card, Field, Pill } from '../../components/ui/Primitives';
import { useProgress, type CompletionOutcome } from '../../context/ProgressContext';
import { useDraft } from '../../hooks/useDraft';
import { PERSONAS } from '../../data/business';
import { clp, cx } from '../../utils/format';

const STEPS = ['Perfiles', 'Tu persona', 'Prioridad', 'Justificación', 'Evaluación'];

const CRITERIA = [
  { id: 'ticket', label: 'Gasta más por pedido' },
  { id: 'frequency', label: 'Compra más seguido' },
  { id: 'fit', label: 'Valora lo que Ñamfri hace distinto (calidad, rapidez)' },
  { id: 'reach', label: 'Es fácil de alcanzar en redes' },
  { id: 'size', label: 'Es el grupo más grande' },
  { id: 'price', label: 'Responde bien a promociones' },
];

/** Qué criterios son VERDAD para cada segmento (según los datos del caso). */
const TRUE_FOR: Record<string, string[]> = {
  martina: ['frequency', 'reach', 'size', 'price'],
  carlos: ['ticket', 'frequency', 'fit'],
  sofia: ['fit', 'ticket'],
};

const CONSEQUENCES: Record<string, { gain: string; lose: string; implies: string[]; value: number }> = {
  martina: {
    gain: 'Volumen de pedidos y mucha difusión orgánica: Martina comparte, etiqueta y trae amigas.',
    lose: 'Ticket bajo y dependencia de promociones. Si la comunicación se vuelve "barata", choca con el posicionamiento artesanal.',
    implies: ['Contenido en TikTok/Reels', 'Ofertas para compartir (no descuentos permanentes)', 'Horario: jueves a sábado de noche'],
    value: 22,
  },
  carlos: {
    gain: 'El ticket más alto y compras predecibles de fin de semana. Valora exactamente lo que Ñamfri hace bien.',
    lose: 'Interactúa poco en redes: el crecimiento orgánico es más lento y dependés más de anuncios y de WhatsApp.',
    implies: ['Mensaje "hoy no cocines"', 'Combo Familiar + bebida el viernes', 'WhatsApp rápido con pedido precargado'],
    value: 30,
  },
  sofia: {
    gain: 'Encaje perfecto con la carne molida en el día: paga por calidad sin pedir descuento y deja buenas reseñas.',
    lose: 'Es el segmento más chico y compra con menos frecuencia: el techo de crecimiento es menor.',
    implies: ['Contenido de proceso (carne molida cada mañana)', 'Google y reseñas como canal', 'Burgers de edición limitada'],
    value: 27,
  },
};

interface Custom { name: string; age: string; occupation: string; motivation: string; frustration: string; channel: string }
const EMPTY: Custom = { name: '', age: '', occupation: '', motivation: '', frustration: '', channel: '' };

export default function M02Persona() {
  const { completeMission } = useProgress();
  const [step, setStep] = useState(0);
  const [custom, setCustom, resetCustom] = useDraft<Custom>('m02-persona', EMPTY);
  const [choice, setChoice] = useState<string>('');
  const [criteria, setCriteria] = useState<string[]>([]);
  const [result, setResult] = useState<{ score: number; outcome: CompletionOutcome; breakdown: Breakdown[] } | null>(null);

  const customFilled = Object.values(custom).filter((v) => v.trim().length >= 2).length;
  const customName = custom.name.trim() || 'Tu persona';

  const evaluation = useMemo(() => {
    const truth = choice === 'custom' ? [] : TRUE_FOR[choice] ?? [];
    const correct = criteria.filter((c) => truth.includes(c));
    const wrong = criteria.filter((c) => !truth.includes(c));
    return { truth, correct, wrong };
  }, [choice, criteria]);

  const finish = () => {
    const personaPts = Math.round((customFilled / 6) * 25) + (custom.motivation.length > 25 ? 5 : 0);
    let justPts: number;
    if (choice === 'custom') justPts = Math.min(40, criteria.length * 8 + (custom.frustration.length > 20 ? 8 : 0));
    else justPts = Math.max(0, Math.round(40 * (evaluation.correct.length / Math.max(2, evaluation.truth.length)) - evaluation.wrong.length * 8));
    const strategic = choice === 'custom' ? 18 + Math.min(8, customFilled) : CONSEQUENCES[choice].value;
    const score = Math.min(100, personaPts + justPts + strategic);
    const breakdown: Breakdown[] = [
      { label: 'Persona propia', points: personaPts, max: 30, note: customFilled < 6 ? 'Completá todos los campos: la frustración y la motivación son lo más útil.' : 'Perfil completo.' },
      { label: 'Justificación con datos', points: justPts, max: 40, note: evaluation.wrong.length ? `${evaluation.wrong.length} criterio(s) no se sostienen con los datos del caso.` : 'Tus argumentos coinciden con los datos.' },
      { label: 'Valor estratégico del segmento', points: strategic, max: 30, note: 'Ningún segmento es "el correcto": cada uno tiene un costo.' },
    ];
    const outcome = completeMission('m02', score, { choice, criteria, persona: custom });
    setResult({ score, outcome, breakdown });
    setStep(4);
  };

  const retry = () => { setResult(null); setChoice(''); setCriteria([]); setStep(0); };

  if (result) {
    const cons = choice !== 'custom' ? CONSEQUENCES[choice] : null;
    return (
      <MissionShell id="m02" steps={STEPS} step={4}>
        <MissionComplete id="m02" score={result.score} outcome={result.outcome} breakdown={result.breakdown} onRetry={retry}>
          <Card className="p-5">
            <p className="label mb-2">Consecuencias estratégicas de tu elección</p>
            {cons ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-basil-500/20 bg-basil-500/[0.05] p-3"><p className="text-xs font-semibold text-basil-400">Lo que ganás</p><p className="mt-1 text-sm text-ink-300">{cons.gain}</p></div>
                <div className="rounded-lg border border-ember-500/20 bg-ember-500/[0.05] p-3"><p className="text-xs font-semibold text-ember-400">Lo que resignás</p><p className="mt-1 text-sm text-ink-300">{cons.lose}</p></div>
                <div className="sm:col-span-2"><p className="text-xs font-semibold text-ink-300">Esto implica para las próximas misiones</p><div className="mt-2 flex flex-wrap gap-2">{cons.implies.map((i) => <Pill key={i}>{i}</Pill>)}</div></div>
              </div>
            ) : (
              <p className="text-sm text-ink-300">Elegiste tu propia persona: {customName}. Es válido si tenés datos que la respalden. El riesgo: sin datos de pedidos, un persona inventado puede reflejar lo que vos creés y no lo que el mercado hace. Validalo preguntando "¿cómo nos conociste?" en cada pedido.</p>
            )}
          </Card>
          {choice !== 'custom' && (
            <Card className="p-5">
              <p className="label mb-2">Tus argumentos vs. los datos</p>
              <ul className="space-y-1.5 text-sm">
                {CRITERIA.filter((c) => criteria.includes(c.id) || evaluation.truth.includes(c.id)).map((c) => {
                  const said = criteria.includes(c.id), real = evaluation.truth.includes(c.id);
                  return (
                    <li key={c.id} className="flex items-center justify-between gap-2">
                      <span className="text-ink-300">{c.label}</span>
                      <Pill tone={said && real ? 'basil' : said ? 'danger' : 'neutral'}>{said && real ? 'Bien visto' : said ? 'No se sostiene' : 'Se te pasó'}</Pill>
                    </li>
                  );
                })}
              </ul>
            </Card>
          )}
        </MissionComplete>
      </MissionShell>
    );
  }

  return (
    <MissionShell id="m02" steps={STEPS} step={step}>
      {step === 0 && (
        <div className="space-y-4 animate-rise">
          <p className="text-ink-300">Estos son tres perfiles reales de clientes de Ñamfri, armados con datos de pedidos. Estudialos: vas a tener que elegir a quién hablarle primero.</p>
          <div className="grid gap-3 md:grid-cols-3">
            {PERSONAS.map((p) => (
              <Card key={p.id} className="p-5">
                <div className="flex items-center gap-3">
                  <span className="num grid size-11 place-items-center rounded-full bg-white/[0.06] text-sm font-semibold text-ink-200">{p.initials}</span>
                  <div><p className="font-display text-lg font-semibold">{p.name}, {p.age}</p><p className="text-xs text-ink-400">{p.role}</p></div>
                </div>
                <ul className="mt-4 space-y-1.5 text-sm text-ink-300">{p.traits.map((t) => <li key={t} className="flex gap-2"><span className="text-ink-600">—</span>{t}</li>)}</ul>
                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/[0.06] pt-3 text-center">
                  <div><p className="label">Ticket</p><p className="num mt-0.5 text-sm">{clp(p.ticket)}</p></div>
                  <div><p className="label">Pedidos/mes</p><p className="num mt-0.5 text-sm">{String(p.frequency).replace('.', ',')}</p></div>
                  <div><p className="label">% base</p><p className="num mt-0.5 text-sm">{Math.round(p.size * 100)}%</p></div>
                </div>
                <p className="mt-3 text-xs text-ink-500">Motivación: <span className="text-ink-300">{p.motivation}</span></p>
              </Card>
            ))}
          </div>
          <div className="flex justify-end"><Button onClick={() => setStep(1)}>Crear mi propio perfil <ArrowRight className="size-4" /></Button></div>
        </div>
      )}

      {step === 1 && (
        <Card className="p-5 sm:p-6 animate-rise">
          <p className="font-display text-xl font-semibold">Creá un buyer persona</p>
          <p className="mt-1 text-sm text-ink-400">Puede ser un cuarto segmento que imagines para Ñamfri (p.ej. oficinas, adolescentes, parejas). Lo más valioso es la motivación y la frustración.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Nombre"><input className="input" value={custom.name} onChange={(e) => setCustom({ ...custom, name: e.target.value })} placeholder="Ej: Diego" /></Field>
            <Field label="Edad"><input className="input" value={custom.age} onChange={(e) => setCustom({ ...custom, age: e.target.value })} placeholder="Ej: 41" inputMode="numeric" /></Field>
            <Field label="Ocupación / contexto"><input className="input" value={custom.occupation} onChange={(e) => setCustom({ ...custom, occupation: e.target.value })} placeholder="Ej: jefe de equipo en una oficina del centro" /></Field>
            <Field label="Canal donde se informa"><input className="input" value={custom.channel} onChange={(e) => setCustom({ ...custom, channel: e.target.value })} placeholder="Ej: LinkedIn, WhatsApp, Google" /></Field>
            <Field label="Motivación de compra" hint="¿Qué quiere lograr?"><textarea className="input min-h-20" value={custom.motivation} onChange={(e) => setCustom({ ...custom, motivation: e.target.value })} placeholder="Ej: celebrar cierres de mes con su equipo sin gastar horas organizando" /></Field>
            <Field label="Frustración actual" hint="¿Qué le molesta hoy?"><textarea className="input min-h-20" value={custom.frustration} onChange={(e) => setCustom({ ...custom, frustration: e.target.value })} placeholder="Ej: pedir para 12 personas por WhatsApp es un caos y siempre llega algo frío" /></Field>
          </div>
          <div className="mt-5 flex items-center justify-between gap-3">
            <button className="text-sm text-ink-500 hover:text-ink-200" onClick={resetCustom}>Limpiar</button>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setStep(0)}>Volver</Button>
              <Button disabled={customFilled < 3} onClick={() => setStep(2)}>Continuar <ArrowRight className="size-4" /></Button>
            </div>
          </div>
        </Card>
      )}

      {step === 2 && (
        <Card className="p-5 sm:p-6 animate-rise">
          <p className="font-display text-xl font-semibold">¿A qué segmento atacás primero?</p>
          <p className="mt-1 text-sm text-ink-400">Con CLP 300.000 al mes no alcanza para hablarle bien a todos. No hay una respuesta única: hay consecuencias.</p>
          <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {PERSONAS.map((p) => (
              <OptionCard key={p.id} selected={choice === p.id} onClick={() => setChoice(p.id)} title={`${p.name} — ${p.role}`} detail={`Ticket ${clp(p.ticket)} · ${String(p.frequency).replace('.', ',')} pedidos/mes · ${Math.round(p.size * 100)}% de la base`} />
            ))}
            <OptionCard selected={choice === 'custom'} onClick={() => setChoice('custom')} title={<span className="flex items-center gap-2"><UserRound className="size-4 text-ink-400" />{customName} (tu persona)</span>} detail={custom.occupation || 'Tu propio segmento'} />
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setStep(1)}>Volver</Button>
            <Button disabled={!choice} onClick={() => setStep(3)}>Justificar <ArrowRight className="size-4" /></Button>
          </div>
        </Card>
      )}

      {step === 3 && (
        <Card className="p-5 sm:p-6 animate-rise">
          <p className="font-display text-xl font-semibold">¿Por qué ese segmento?</p>
          <p className="mt-1 text-sm text-ink-400">Marcá los argumentos que, según los datos, son ciertos para tu elección. Elegir argumentos que no se sostienen resta puntos.</p>
          <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {CRITERIA.map((c) => (
              <OptionCard key={c.id} compact selected={criteria.includes(c.id)} onClick={() => setCriteria((p) => (p.includes(c.id) ? p.filter((x) => x !== c.id) : [...p, c.id]))} title={c.label} />
            ))}
          </div>
          <p className={cx('mt-3 text-xs', criteria.length ? 'text-ink-500' : 'text-ink-600')}>{criteria.length} argumento(s) seleccionados</p>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setStep(2)}>Volver</Button>
            <Button disabled={!criteria.length} onClick={finish}>Evaluar decisión</Button>
          </div>
        </Card>
      )}
    </MissionShell>
  );
}
