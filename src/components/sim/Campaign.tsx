import { Check, Circle, TrendingDown, TrendingUp } from 'lucide-react';
import { CAMP_FIELDS, CONVERSION_TACTICS, gradeCopy, type CampaignConfig, type CampaignResult, type CampField } from '../../services/simulation/campaign';
import type { Business } from '../../types';
import { OptionCard } from '../mission/OptionCard';
import { Card, Field, Pill } from '../ui/Primitives';
import { useCountUp } from '../../hooks/useCountUp';
import { clp, cx, dec, num } from '../../utils/format';

const FIELDS = Object.keys(CAMP_FIELDS) as CampField[];

export function campaignReady(cfg: CampaignConfig) {
  return FIELDS.every((f) => cfg.choices[f]) && cfg.hook.trim().length > 3 && cfg.cta.trim().length > 3;
}

export function CampaignBuilder({ cfg, onChange, business }: { cfg: CampaignConfig; onChange: (c: CampaignConfig) => void; business: Business }) {
  const copy = gradeCopy(cfg.hook, cfg.cta);
  const minBudget = Math.min(50_000, business.budget);
  const set = (f: CampField, id: string) => onChange({ ...cfg, choices: { ...cfg.choices, [f]: id } });

  const block = (f: CampField, i: number) => (
    <Card key={f} className="p-4 sm:p-5">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <p className="font-semibold"><span className="num mr-2 text-ink-500">{String(i + 1).padStart(2, '0')}</span>{CAMP_FIELDS[f].title}</p>
        <p className="hidden text-xs text-ink-500 sm:block">{CAMP_FIELDS[f].hint}</p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {CAMP_FIELDS[f].options.map((o) => <OptionCard key={o.id} compact selected={cfg.choices[f] === o.id} onClick={() => set(f, o.id)} title={o.label} detail={o.detail} />)}
      </div>
    </Card>
  );

  return (
    <div className="space-y-4">
      {(['objective', 'audience', 'valueProp', 'offer'] as CampField[]).map((f, i) => block(f, i))}

      <Card className="p-4 sm:p-5">
        <div className="mb-3 flex items-baseline justify-between">
          <p className="font-semibold"><span className="num mr-2 text-ink-500">05</span>Presupuesto</p>
          <p className="num text-lg font-semibold text-ember-300">{clp(cfg.budget)}</p>
        </div>
        <input type="range" min={minBudget} max={business.budget} step={10_000} value={Math.min(cfg.budget, business.budget)} onChange={(e) => onChange({ ...cfg, budget: Number(e.target.value) })} className="w-full accent-[var(--color-ember-500)]" aria-label="Presupuesto" />
        <div className="num mt-1 flex justify-between text-[11px] text-ink-500"><span>{clp(minBudget)}</span><span>{clp(business.budget)} (disponible)</span></div>
      </Card>

      {(['channel', 'creative'] as CampField[]).map((f, i) => block(f, i + 5))}

      <Card className="p-4 sm:p-5">
        <p className="mb-3 font-semibold"><span className="num mr-2 text-ink-500">08</span>Copy</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Hook"><input className="input" value={cfg.hook} onChange={(e) => onChange({ ...cfg, hook: e.target.value })} placeholder="¿Viernes y cero ganas de cocinar?" /></Field>
          <Field label="Texto del botón / CTA"><input className="input" value={cfg.cta} onChange={(e) => onChange({ ...cfg, cta: e.target.value })} placeholder="Pedí por WhatsApp en 1 mensaje" /></Field>
        </div>
        <ul className="mt-3 grid gap-1 sm:grid-cols-2">
          {copy.checks.map((c) => <li key={c.label} className={cx('flex items-center gap-1.5 text-xs', c.ok ? 'text-basil-400' : 'text-ink-500')}>{c.ok ? <Check className="size-3.5" /> : <Circle className="size-3" />}{c.label}</li>)}
        </ul>
      </Card>

      {(['cta', 'landing'] as CampField[]).map((f, i) => block(f, i + 8))}

      <Card className="p-4 sm:p-5">
        <p className="mb-1 font-semibold"><span className="num mr-2 text-ink-500">11</span>Estrategia de conversión</p>
        <p className="mb-3 text-xs text-ink-500">Elegí todas las que vas a aplicar.</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {CONVERSION_TACTICS.map((t) => (
            <OptionCard key={t.id} compact selected={cfg.tactics.includes(t.id)} onClick={() => onChange({ ...cfg, tactics: cfg.tactics.includes(t.id) ? cfg.tactics.filter((x) => x !== t.id) : [...cfg.tactics, t.id] })} title={t.label} />
          ))}
        </div>
      </Card>
    </div>
  );
}

function Big({ label, value, format, tone }: { label: string; value: number; format: (n: number) => string; tone?: 'good' | 'bad' }) {
  const v = useCountUp(value, 1300);
  return (
    <div className="border-b border-white/[0.06] py-3 last:border-0 sm:border-b-0 sm:border-r sm:px-4 sm:py-0 sm:last:border-r-0">
      <p className="label">{label}</p>
      <p className={cx('num mt-1 text-2xl font-semibold', tone === 'good' && 'text-basil-400', tone === 'bad' && 'text-danger-400')}>{format(v)}</p>
    </div>
  );
}

export function CampaignReport({ result, business }: { result: CampaignResult; business: Business }) {
  const be = 1 / business.grossMargin;
  const pos = result.impacts.filter((i) => i.effect > 0.02).slice(0, 3);
  const neg = result.impacts.filter((i) => i.effect < -0.02).slice(0, 3);
  const maxAbs = Math.max(0.01, ...result.impacts.map((i) => Math.abs(i.effect)));
  const unspent = result.budget - result.spend;

  return (
    <div className="space-y-4">
      <Card className="overflow-hidden p-5 sm:p-6">
        <div aria-hidden className="pointer-events-none absolute -left-20 -top-20 size-60 rounded-full bg-ember-500/10 blur-3xl" />
        <p className="label relative text-ember-400">Resultado · campaña de 14 días</p>
        <div className="relative mt-4 grid gap-0 sm:grid-cols-4">
          <Big label="Presupuesto" value={result.spend} format={clp} />
          <Big label="Alcance" value={result.reach} format={num} />
          <Big label="Clicks" value={result.clicks} format={num} />
          <Big label="Pedidos" value={result.orders} format={num} />
        </div>
        <div className="relative mt-4 grid gap-0 border-t border-white/[0.06] pt-4 sm:grid-cols-4">
          <Big label="Ingresos" value={result.revenue} format={clp} />
          <Big label="CAC" value={result.cac} format={clp} />
          <Big label="ROAS" value={result.roas} format={(n) => dec(n, 1)} tone={result.roas >= be ? 'good' : 'bad'} />
          <Big label="Ganancia neta" value={result.profit} format={clp} tone={result.profit >= 0 ? 'good' : 'bad'} />
        </div>
        {unspent > 0 && <p className="relative mt-4 text-xs text-ink-500">Quedaron {clp(unspent)} sin usar: el canal elegido no puede absorber más presupuesto.</p>}
      </Card>

      <Card className="p-5 sm:p-6">
        <p className="label mb-1">Informe: qué decisiones tuvieron impacto</p>
        <p className="mb-4 text-sm text-ink-400">Efecto estimado de cada decisión sobre los pedidos o el ingreso, frente a una opción neutra.</p>
        <div className="space-y-3">
          {result.impacts.map((i) => (
            <div key={i.label + i.decision} className="grid gap-1 sm:grid-cols-[180px_1fr]">
              <div>
                <p className="text-xs text-ink-500">{i.kind === 'coherence' ? 'Coherencia' : i.label}</p>
                <p className="text-sm text-ink-200">{i.kind === 'coherence' ? i.label : i.decision}</p>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-white/[0.05]">
                    <div className="absolute inset-y-0 left-1/2 w-px bg-white/15" />
                    <div className={cx('absolute inset-y-0 rounded-full', i.effect >= 0 ? 'left-1/2 bg-basil-500' : 'right-1/2 bg-danger-400')} style={{ width: `${(Math.abs(i.effect) / maxAbs) * 50}%` }} />
                  </div>
                  <span className={cx('num w-14 text-right text-xs', i.effect >= 0 ? 'text-basil-400' : 'text-danger-400')}>{i.effect >= 0 ? '+' : ''}{Math.round(i.effect * 100)}%</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-ink-400">{i.note}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-3 md:grid-cols-2">
        <Card className="p-5">
          <p className="label mb-2 flex items-center gap-1.5 text-basil-400"><TrendingUp className="size-3.5" /> Lo que empujó</p>
          {pos.length ? <ul className="space-y-1.5 text-sm text-ink-300">{pos.map((p) => <li key={p.label + p.decision}>— {p.kind === 'coherence' ? p.label : `${p.label}: ${p.decision}`}</li>)}</ul> : <p className="text-sm text-ink-500">Ninguna decisión destacó positivamente.</p>}
        </Card>
        <Card className="p-5">
          <p className="label mb-2 flex items-center gap-1.5 text-ember-400"><TrendingDown className="size-3.5" /> Lo que frenó</p>
          {neg.length ? <ul className="space-y-1.5 text-sm text-ink-300">{neg.map((p) => <li key={p.label + p.decision}>— {p.kind === 'coherence' ? p.label : `${p.label}: ${p.decision}`}</li>)}</ul> : <p className="text-sm text-ink-500">Nada frenó de forma importante.</p>}
        </Card>
      </div>

      <Card className="p-5">
        <p className="label mb-2">Veredicto</p>
        <p className="text-sm leading-relaxed text-ink-200">
          {result.roas >= be * 1.5
            ? `Campaña rentable desde la primera compra: ROAS ${dec(result.roas, 1)} contra un equilibrio de ${dec(be, 1)}. Las piezas trabajan juntas; el próximo paso es escalar presupuesto de a poco vigilando que el CAC no se dispare.`
            : result.roas >= be
              ? `Campaña apenas rentable (ROAS ${dec(result.roas, 1)} vs. equilibrio ${dec(be, 1)}). Funciona, pero la ganancia depende de que esos clientes vuelvan. Revisá la decisión que más frenó antes de escalar.`
              : `La campaña pierde plata en la primera compra (ROAS ${dec(result.roas, 1)} vs. equilibrio ${dec(be, 1)}). No es el fin del mundo si trae clientes con alta recompra, pero con estos números conviene corregir primero lo que más frenó.`}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Pill tone={result.coherence >= 1.1 ? 'basil' : result.coherence >= 0.95 ? 'cheese' : 'danger'}>Coherencia ×{dec(result.coherence, 2)}</Pill>
          <Pill>{num(result.newCustomers)} clientes nuevos</Pill>
        </div>
      </Card>
    </div>
  );
}
