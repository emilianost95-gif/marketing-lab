import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { MissionShell } from '../../components/mission/MissionShell';
import { MissionComplete, type Breakdown } from '../../components/mission/MissionComplete';
import { DecisionFeedback } from '../../components/mission/DecisionFeedback';
import { OptionCard } from '../../components/mission/OptionCard';
import { Funnel, type FunnelStage } from '../../components/charts/Funnel';
import { Button } from '../../components/ui/Button';
import { Card, Pill } from '../../components/ui/Primitives';
import { useProgress, type CompletionOutcome } from '../../context/ProgressContext';
import type { DecisionOption } from '../../types';
import { clp, num } from '../../utils/format';
import { LUCA_PIZZA } from '../../data/business';

const STEPS = ['Encontrar la fuga', 'Diagnóstico', 'Solución', 'Evaluación'];

const STAGES: FunnelStage[] = [
  { id: 'visits', label: 'Visitas', value: 10_000 },
  { id: 'interested', label: 'Interesados', value: 1_500 },
  { id: 'clicks', label: 'Clicks', value: 600 },
  { id: 'contacts', label: 'Contactos', value: 150 },
  { id: 'orders', label: 'Pedidos', value: 20 },
  { id: 'repeat', label: 'Recurrentes', value: 6 },
];

const BENCH: Record<string, number> = {
  'visits->interested': 0.15, 'interested->clicks': 0.35, 'clicks->contacts': 0.25, 'contacts->orders': 0.5, 'orders->repeat': 0.35,
};

const TRANSITIONS: Record<string, DecisionOption> = {
  'visits->interested': { id: 'visits->interested', label: 'Visitas → Interesados (15%)', score: 30, why: 'es donde se pierde más gente en números absolutos (8.500 personas)', worksIf: 'la tasa estuviera muy por debajo de lo normal, pero 15% es esperable para contenido en redes', risk: 'mejorar la parte más ancha del embudo multiplica el tráfico que después se pierde más abajo' },
  'interested->clicks': { id: 'interested->clicks', label: 'Interesados → Clicks (40%)', score: 25, why: 'un clic es el primer paso concreto hacia la compra', worksIf: 'el CTA fuera débil, pero 40% ya supera el esperable (~35%)', risk: 'optimizás una etapa que funciona bien' },
  'clicks->contacts': { id: 'clicks->contacts', label: 'Clicks → Contactos (25%)', score: 50, why: 'mucha gente hace clic y no escribe', worksIf: 'la página intermedia confundiera (sin precios, sin botón claro)', risk: 'está en el rango esperable; no es la peor fuga' },
  'contacts->orders': { id: 'contacts->orders', label: 'Contactos → Pedidos (13%)', score: 100, why: 'es la tasa más baja frente a lo esperable (~50%) y son personas con intención altísima: ya escribieron', worksIf: 'encontrás la fricción en la conversación (demora, falta de precios, pagos)', risk: 'la solución es operativa (equipo, procesos), no solo de comunicación' },
  'orders->repeat': { id: 'orders->repeat', label: 'Pedidos → Recurrentes (30%)', score: 55, why: 'la recompra es la forma más barata de crecer', worksIf: 'la experiencia de primera compra ya fuera buena', risk: 'con solo 20 pedidos, casi no hay base para retener: primero hay que convertir' },
};

const CAUSES: DecisionOption[] = [
  { id: 'slow', label: 'La respuesta por WhatsApp tarda 14 min (30 en hora punta)', score: 95, why: 'en delivery, quien espera con hambre abre otra app', worksIf: 'lo confirmás midiendo tiempos de respuesta vs. pedidos cerrados', risk: 'puede haber más de una causa a la vez' },
  { id: 'price', label: 'Los precios son muy altos', score: 40, why: 'el precio siempre es sospechoso', worksIf: 'los chats mostraran abandono justo al recibir los precios', risk: 'bajar precios sin evidencia destruye margen y posicionamiento' },
  { id: 'menu', label: 'No hay carta con precios: hay que preguntar todo', score: 80, why: 'cada pregunta extra es un paso donde se pierde gente', worksIf: 'los chats tienen muchas preguntas de "¿cuánto sale?"', risk: 'resolverlo sin arreglar la demora da una mejora parcial' },
  { id: 'zone', label: 'Muchos contactos están fuera del radio de delivery', score: 50, why: 'si no llegás, no hay venta', worksIf: 'los anuncios apuntaran a toda la ciudad', risk: 'si el público está bien segmentado a 4 km, no es la causa principal' },
];

const FIXES: { id: string; label: string; effect: Record<string, number>; cost: string }[] = [
  { id: 'quick-replies', label: 'Respuestas rápidas + una persona dedicada a WhatsApp de 19 a 22 h', effect: { 'contacts->orders': 1.9 }, cost: 'Operativo (turno)' },
  { id: 'menu-link', label: 'Carta con precios y link de pedido fijado en el chat y la bio', effect: { 'contacts->orders': 1.35, 'clicks->contacts': 1.1 }, cost: 'Bajo' },
  { id: 'more-ads', label: 'Duplicar la inversión en anuncios', effect: { visits: 2 }, cost: 'CLP 300.000 extra' },
  { id: 'discount', label: 'Descuento del 20% a quien escriba', effect: { 'contacts->orders': 1.25 }, cost: '20% del margen en cada pedido' },
  { id: 'loyalty', label: 'Sello digital: 6ª pizza gratis', effect: { 'orders->repeat': 1.35 }, cost: 'Bajo' },
];

export default function M07Funnel() {
  const { completeMission } = useProgress();
  const [step, setStep] = useState(0);
  const [transition, setTransition] = useState('');
  const [revealed1, setRevealed1] = useState(false);
  const [cause, setCause] = useState('');
  const [revealed2, setRevealed2] = useState(false);
  const [fixes, setFixes] = useState<string[]>([]);
  const [result, setResult] = useState<{ score: number; outcome: CompletionOutcome; breakdown: Breakdown[] } | null>(null);

  const improved = useMemo(() => {
    const mult: Record<string, number> = {};
    let visitsMult = 1;
    fixes.forEach((f) => {
      const fx = FIXES.find((x) => x.id === f)!.effect;
      Object.entries(fx).forEach(([k, v]) => { if (k === 'visits') visitsMult *= v; else mult[k] = (mult[k] ?? 1) * v; });
    });
    const out: FunnelStage[] = [];
    STAGES.forEach((s, i) => {
      if (i === 0) return out.push({ ...s, value: Math.round(s.value * visitsMult) });
      const prev = STAGES[i - 1];
      const t = `${prev.id}->${s.id}`;
      const rate = Math.min(0.9, (s.value / prev.value) * (mult[t] ?? 1));
      out.push({ ...s, value: Math.round(out[i - 1].value * rate) });
    });
    return out;
  }, [fixes]);

  const extraOrders = improved[4].value - STAGES[4].value;
  const costOk = !fixes.includes('more-ads') && !fixes.includes('discount');

  const finish = () => {
    const t = TRANSITIONS[transition]?.score ?? 0;
    const c = CAUSES.find((x) => x.id === cause)?.score ?? 0;
    const hasCore = fixes.includes('quick-replies') || fixes.includes('menu-link');
    const fixPts = (hasCore ? 15 : 0) + (costOk ? 10 : 3);
    const score = Math.round(t * 0.5 + c * 0.25 + fixPts);
    const breakdown: Breakdown[] = [
      { label: 'Dónde investigar primero', points: t * 0.5, max: 50 },
      { label: 'Hipótesis de causa', points: c * 0.25, max: 25 },
      { label: 'Solución elegida', points: fixPts, max: 25, note: !hasCore ? 'Tus acciones no atacan la fuga principal.' : !costOk ? 'Funciona, pero con un costo que otras opciones evitan.' : 'Atacás la fuga con bajo costo.' },
    ];
    const outcome = completeMission('m07', score, { transition, cause, fixes });
    setResult({ score, outcome, breakdown });
    setStep(3);
  };

  if (result) {
    return (
      <MissionShell id="m07" steps={STEPS} step={3}>
        <MissionComplete id="m07" score={result.score} outcome={result.outcome} breakdown={result.breakdown} onRetry={() => { setResult(null); setStep(0); setTransition(''); setRevealed1(false); setCause(''); setRevealed2(false); setFixes([]); }}>
          <Card className="p-5">
            <p className="label mb-2">El razonamiento</p>
            <p className="text-sm leading-relaxed text-ink-300">
              No se mira dónde se pierde <em>más gente</em>, sino qué tasa está <em>más lejos de lo esperable</em>. De 150 personas que ya escribieron —intención máxima— solo 20 compran (13% contra ~50% esperable). Arreglar eso con {num(150)} contactos vale mucho más que traer {num(10_000)} visitas nuevas a un proceso que pierde 87 de cada 100 interesados reales.
            </p>
            <p className="mt-3 text-sm text-ink-300">Con tus acciones: <strong className="text-ink-100">{extraOrders >= 0 ? '+' : ''}{extraOrders} pedidos</strong> sobre la misma base ≈ <span className="num text-ink-100">{clp(extraOrders * LUCA_PIZZA.avgTicket)}</span> extra.</p>
          </Card>
        </MissionComplete>
      </MissionShell>
    );
  }

  return (
    <MissionShell id="m07" steps={STEPS} step={step}>
      {step === 0 && (
        <div className="grid gap-5 lg:grid-cols-[1fr_320px] animate-rise">
          <Card className="p-5 sm:p-6">
            <p className="label">Embudo de Luca · último mes (campañas en redes)</p>
            <p className="mt-2 font-display text-xl font-semibold">¿Dónde investigarías primero?</p>
            <p className="mt-1 text-sm text-ink-400">Tocá la transición entre dos etapas que te parece el problema principal.</p>
            <div className="mt-5">
              <Funnel stages={STAGES} selected={transition} onSelect={revealed1 ? undefined : setTransition} highlight={revealed1 ? 'contacts->orders' : undefined} benchmarks={revealed1 ? BENCH : undefined} />
            </div>
            {revealed1 && TRANSITIONS[transition] && <DecisionFeedback className="mt-5" option={TRANSITIONS[transition]} all={Object.values(TRANSITIONS)} />}
            <div className="mt-5 flex justify-end">
              {!revealed1 ? <Button disabled={!transition} onClick={() => setRevealed1(true)}>Confirmar</Button> : <Button onClick={() => setStep(1)}>Diagnosticar la causa <ArrowRight className="size-4" /></Button>}
            </div>
          </Card>
          <Card className="h-fit p-5">
            <p className="label mb-2">Cómo leer un embudo</p>
            <ul className="space-y-2 text-sm text-ink-300">
              <li>— Calculá la tasa de paso entre etapas, no mires solo los totales.</li>
              <li>— Compará cada tasa con lo que es normal en tu industria.</li>
              <li>— Priorizá donde la gente ya mostró más intención: ahí cada punto vale más.</li>
            </ul>
            {revealed1 && <p className="mt-3 text-xs text-ink-500">Ahora se muestran las tasas esperables para delivery local.</p>}
          </Card>
        </div>
      )}

      {step === 1 && (
        <Card className="p-5 sm:p-6 animate-rise">
          <p className="font-display text-xl font-semibold">150 personas escribieron y solo 20 pidieron. ¿Cuál es tu hipótesis principal?</p>
          <p className="mt-1 text-sm text-ink-400">Dato del caso: el tiempo promedio de respuesta en WhatsApp es de 14 minutos y la carta de Instagram no tiene precios.</p>
          <div className="mt-5 space-y-2.5">
            {CAUSES.map((c) => <OptionCard key={c.id} disabled={revealed2} selected={cause === c.id} onClick={() => setCause(c.id)} title={c.label} />)}
          </div>
          {revealed2 && <DecisionFeedback className="mt-5" option={CAUSES.find((c) => c.id === cause)!} all={CAUSES} />}
          <div className="mt-5 flex justify-end">
            {!revealed2 ? <Button disabled={!cause} onClick={() => setRevealed2(true)}>Confirmar</Button> : <Button onClick={() => setStep(2)}>Elegir acciones <ArrowRight className="size-4" /></Button>}
          </div>
        </Card>
      )}

      {step === 2 && (
        <div className="grid gap-5 lg:grid-cols-2 animate-rise">
          <Card className="p-5 sm:p-6">
            <p className="font-display text-xl font-semibold">Elegí hasta 2 acciones</p>
            <p className="mt-1 text-sm text-ink-400">El embudo se recalcula en vivo.</p>
            <div className="mt-5 space-y-2.5">
              {FIXES.map((f) => (
                <OptionCard key={f.id} compact selected={fixes.includes(f.id)} disabled={!fixes.includes(f.id) && fixes.length >= 2}
                  onClick={() => setFixes((p) => (p.includes(f.id) ? p.filter((x) => x !== f.id) : p.length < 2 ? [...p, f.id] : p))}
                  title={f.label} detail={`Costo: ${f.cost}`} />
              ))}
            </div>
            <div className="mt-5 flex justify-end"><Button disabled={!fixes.length} onClick={finish}>Ver evaluación <ArrowRight className="size-4" /></Button></div>
          </Card>
          <Card className="h-fit p-5 sm:p-6 lg:sticky lg:top-6">
            <div className="mb-4 flex items-center justify-between">
              <p className="label">Embudo proyectado</p>
              <Pill tone={extraOrders > 0 ? 'basil' : 'neutral'}>{extraOrders >= 0 ? '+' : ''}{extraOrders} pedidos</Pill>
            </div>
            <Funnel stages={improved} />
          </Card>
        </div>
      )}
    </MissionShell>
  );
}
