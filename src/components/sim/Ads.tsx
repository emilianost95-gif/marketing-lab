import { AD_AUDIENCES, AD_CREATIVES, AD_DESTINATIONS, AD_OBJECTIVES, AD_PLACEMENTS, type AdChoice, type AdConfig, type AdResult } from '../../services/simulation/ads';
import { OptionCard } from '../mission/OptionCard';
import { Card, Pill } from '../ui/Primitives';
import { clp, cx, dec, num, pct } from '../../utils/format';
import { useCountUp } from '../../hooks/useCountUp';
import { AlertTriangle } from 'lucide-react';

const GROUPS: { key: keyof Omit<AdConfig, 'allocation'>; title: string; list: AdChoice[] }[] = [
  { key: 'objective', title: 'Objetivo de campaña', list: AD_OBJECTIVES },
  { key: 'creative', title: 'Creatividad', list: AD_CREATIVES },
  { key: 'placement', title: 'Ubicación', list: AD_PLACEMENTS },
  { key: 'destination', title: 'CTA / destino', list: AD_DESTINATIONS },
];

export function AdsBuilder({ cfg, onChange, budget }: { cfg: AdConfig; onChange: (c: AdConfig) => void; budget: number }) {
  const allocated = Object.values(cfg.allocation).reduce((a, b) => a + b, 0);
  const remaining = budget - allocated;
  const step = budget >= 200_000 ? 10_000 : 5_000;

  const setAlloc = (id: string, v: number) => {
    const others = allocated - (cfg.allocation[id] ?? 0);
    const capped = Math.min(v, budget - others);
    onChange({ ...cfg, allocation: { ...cfg.allocation, [id]: Math.max(0, capped) } });
  };

  return (
    <div className="space-y-4">
      <Card className="p-4 sm:p-5">
        <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
          <p className="font-semibold">Distribución del presupuesto · {clp(budget)}</p>
          <Pill tone={remaining === 0 ? 'basil' : 'cheese'}>{remaining === 0 ? 'Todo asignado' : `Sin asignar: ${clp(remaining)}`}</Pill>
        </div>
        <p className="mb-4 text-xs text-ink-500">Repartilo entre públicos (conjuntos de anuncios). Podés dejar alguno en cero.</p>
        <div className="space-y-4">
          {AD_AUDIENCES.map((a) => {
            const v = cfg.allocation[a.id] ?? 0;
            return (
              <div key={a.id}>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-sm font-medium">{a.label} <span className="text-xs font-normal text-ink-500">· {a.detail}</span></p>
                  <p className="num text-sm text-ink-200">{clp(v)}</p>
                </div>
                <input
                  type="range" min={0} max={budget} step={step} value={v}
                  onChange={(e) => setAlloc(a.id, Number(e.target.value))}
                  className="mt-2 w-full accent-[var(--color-ember-500)]"
                  aria-label={`Presupuesto para ${a.label}`}
                />
                <p className="num text-[11px] text-ink-500">Tamaño aprox.: {num(a.size)} personas</p>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex gap-2">
          <button className="text-xs text-ink-400 hover:text-ink-100" onClick={() => onChange({ ...cfg, allocation: Object.fromEntries(AD_AUDIENCES.map((a) => [a.id, Math.floor(budget / AD_AUDIENCES.length / step) * step])) })}>Repartir parejo</button>
          <span className="text-ink-700">·</span>
          <button className="text-xs text-ink-400 hover:text-ink-100" onClick={() => onChange({ ...cfg, allocation: {} })}>Limpiar</button>
        </div>
      </Card>

      {GROUPS.map((g) => (
        <Card key={g.key} className="p-4 sm:p-5">
          <p className="mb-3 font-semibold">{g.title}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {g.list.map((o) => <OptionCard key={o.id} compact selected={cfg[g.key] === o.id} onClick={() => onChange({ ...cfg, [g.key]: o.id })} title={o.label} detail={o.detail} />)}
          </div>
        </Card>
      ))}
    </div>
  );
}

function Kpi({ label, value, format, hint, tone }: { label: string; value: number; format: (n: number) => string; hint: string; tone?: 'good' | 'bad' }) {
  const v = useCountUp(value, 1100);
  return (
    <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3" title={hint}>
      <p className="label">{label}</p>
      <p className={cx('num mt-1 text-lg font-semibold', tone === 'good' && 'text-basil-400', tone === 'bad' && 'text-danger-400')}>{format(v)}</p>
      <p className="mt-0.5 text-[11px] leading-snug text-ink-500">{hint}</p>
    </div>
  );
}

export function AdsResults({ result }: { result: AdResult }) {
  const t = result.total;
  const good = t.roas >= result.breakEvenRoas;
  return (
    <div className="space-y-4">
      <Card className="p-5">
        <p className="label mb-3">Resultado total de la campaña</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          <Kpi label="CPM" value={t.cpm} format={clp} hint="Costo por mil impresiones" />
          <Kpi label="CTR" value={t.ctr} format={(n) => pct(n, 2)} hint="Clics / impresiones" />
          <Kpi label="CPC" value={t.cpc} format={clp} hint="Costo por clic" />
          <Kpi label="Conversiones" value={t.orders} format={num} hint="Pedidos atribuidos" />
          <Kpi label="CPA" value={t.cpa} format={clp} hint="Costo por pedido" />
          <Kpi label="ROAS" value={t.roas} format={(n) => `${dec(n, 2)}x`} hint={`Equilibrio: ${dec(result.breakEvenRoas, 1)}x`} tone={good ? 'good' : 'bad'} />
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg bg-white/[0.02] p-3"><p className="label">Invertido</p><p className="num mt-1 font-semibold">{clp(t.spend)}</p></div>
          <div className="rounded-lg bg-white/[0.02] p-3"><p className="label">Ingresos</p><p className="num mt-1 font-semibold">{clp(t.revenue)}</p></div>
          <div className="rounded-lg bg-white/[0.02] p-3"><p className="label">Ganancia bruta − inversión</p><p className={cx('num mt-1 font-semibold', result.profit >= 0 ? 'text-basil-400' : 'text-danger-400')}>{clp(result.profit)}</p></div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <p className="label px-5 pt-5">Por conjunto de anuncios</p>
        <div className="overflow-x-auto p-2">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="text-left font-mono text-[11px] uppercase tracking-wider text-ink-500">
                {['Público', 'Inversión', 'Impr.', 'Frec.', 'CTR', 'CPC', 'Pedidos', 'CPA', 'ROAS'].map((h) => <th key={h} className="px-3 py-2 font-medium">{h}</th>)}
              </tr>
            </thead>
            <tbody className="num">
              {result.sets.map((s) => (
                <tr key={s.audience.id} className="border-t border-white/[0.05]">
                  <td className="px-3 py-2.5 font-sans text-ink-200">{s.audience.label}</td>
                  <td className="px-3 py-2.5">{clp(s.spend)}</td>
                  <td className="px-3 py-2.5">{num(s.impressions)}</td>
                  <td className={cx('px-3 py-2.5', s.frequency > 3 && 'text-danger-400')}>{dec(s.frequency, 1)}</td>
                  <td className="px-3 py-2.5">{pct(s.ctr, 2)}</td>
                  <td className="px-3 py-2.5">{clp(s.cpc)}</td>
                  <td className="px-3 py-2.5">{s.orders}</td>
                  <td className="px-3 py-2.5">{s.orders ? clp(s.cpa) : '—'}</td>
                  <td className={cx('px-3 py-2.5 font-semibold', s.roas >= result.breakEvenRoas ? 'text-basil-400' : 'text-danger-400')}>{dec(s.roas, 2)}x</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {result.notes.length > 0 && (
        <Card className="p-5">
          <p className="label mb-2">Lo que pasó</p>
          <ul className="space-y-2">
            {result.notes.map((n) => <li key={n} className="flex gap-2 text-sm text-ink-300"><AlertTriangle className="mt-0.5 size-4 shrink-0 text-cheese-400" />{n}</li>)}
          </ul>
        </Card>
      )}
    </div>
  );
}
