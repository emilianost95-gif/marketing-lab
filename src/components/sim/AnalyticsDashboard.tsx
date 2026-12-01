import { useMemo, useState } from 'react';
import { generateNamfriAnalytics, summarize, weekly, type DayData } from '../../services/analytics';
import { BarChart, CHART, Legend, LineChart } from '../charts/Charts';
import { Card, Segmented, Stat } from '../ui/Primitives';
import { clp, compact, dec, num, pct } from '../../utils/format';

export type Period = '7' | '30' | '90';

const ALL = generateNamfriAnalytics();

function bandsFor(days: DayData[], grouped: boolean) {
  const bands: { from: number; to: number; label: string; tone: 'cheese' | 'basil' }[] = [];
  const phases: DayData['phase'][] = ['promo', 'whatsapp'];
  const names = { promo: 'Promo 2x1', whatsapp: 'WhatsApp ordenado' } as const;
  phases.forEach((ph) => {
    const idx = days.map((d, i) => (d.phase === ph ? i : -1)).filter((i) => i >= 0);
    if (!idx.length) return;
    // Las semanas se agrupan desde el final (ver weekly), así que se descuenta el resto inicial.
    const offset = days.length % 7;
    const f = grouped ? Math.max(0, Math.floor((idx[0] - offset) / 7)) : idx[0];
    const t = grouped ? Math.floor((idx[idx.length - 1] - offset) / 7) : idx[idx.length - 1];
    bands.push({ from: f, to: t, label: names[ph as 'promo' | 'whatsapp'], tone: ph === 'promo' ? 'cheese' : 'basil' });
  });
  return bands;
}

/** Dashboard de Ñamfri Burgers con selector de período y comparación contra el período anterior. */
export function AnalyticsDashboard({ period: controlled, onPeriod, compact: narrow }: { period?: Period; onPeriod?: (p: Period) => void; compact?: boolean }) {
  const [local, setLocal] = useState<Period>('90');
  const period = controlled ?? local;
  const setPeriod = onPeriod ?? setLocal;
  const n = Number(period);

  const { cur, prev, s, p, series } = useMemo(() => {
    const cur = ALL.slice(-n);
    const prev = ALL.slice(-2 * n, -n);
    const s = summarize(cur);
    const p = summarize(prev);
    const grouped = n >= 60;
    const src = grouped
      ? weekly(cur).map((w) => ({ label: w.label, revenue: w.revenue, orders: w.orders, ticket: w.ticket, newC: w.newCustomers, retC: w.returningCustomers }))
      : cur.filter((d) => d.open || n <= 7).map((d) => ({ label: d.label, revenue: d.revenue, orders: d.orders, ticket: d.orders ? d.revenue / d.orders : 0, newC: d.newCustomers, retC: d.returningCustomers }));
    return { cur, prev, s, p, series: src };
  }, [n]);

  const delta = (a: number, b: number) => (b ? (a - b) / b : undefined);
  const grouped = n >= 60;
  const bands = grouped ? bandsFor(cur, true) : [];
  const labels = series.map((x) => x.label);
  void prev;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-400">Comparado con los {n} días anteriores</p>
        <Segmented<Period> value={period} onChange={setPeriod} options={[{ value: '7', label: '7 días' }, { value: '30', label: '30 días' }, { value: '90', label: '90 días' }]} />
      </div>

      <div className={narrow ? 'grid grid-cols-2 gap-3 sm:grid-cols-3' : 'grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5'}>
        <Stat label="Ventas" value={s.revenue} format={clp} delta={delta(s.revenue, p.revenue)} className="col-span-2 md:col-span-1" />
        <Stat label="Pedidos" value={s.orders} format={num} delta={delta(s.orders, p.orders)} />
        <Stat label="Ticket promedio" value={s.avgTicket} format={clp} delta={delta(s.avgTicket, p.avgTicket)} />
        <Stat label="Conversión" value={s.conversion} format={(v) => pct(v, 2)} delta={delta(s.conversion, p.conversion)} hint="pedidos / visitas" />
        <Stat label="ROAS" value={s.roas} format={(v) => `${dec(v, 2)}x`} delta={delta(s.roas, p.roas)} />
        <Stat label="CAC" value={s.cac} format={clp} delta={delta(s.cac, p.cac)} hint="↓ es mejor" lowerIsBetter />
        <Stat label="CPA" value={s.cpa} format={clp} delta={delta(s.cpa, p.cpa)} hint="↓ es mejor" lowerIsBetter />
        <Stat label="Clientes nuevos" value={s.newCustomers} format={num} delta={delta(s.newCustomers, p.newCustomers)} />
        <Stat label="Recurrentes" value={s.returningCustomers} format={num} delta={delta(s.returningCustomers, p.returningCustomers)} />
        <Stat label="Inversión ads" value={s.adSpend} format={clp} delta={delta(s.adSpend, p.adSpend)} />
      </div>

      <div className={narrow ? 'grid gap-4' : 'grid gap-4 lg:grid-cols-2'}>
        <Card className="p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-semibold">Ventas {grouped ? 'semanales' : 'diarias'}</p>
            <Legend items={[{ name: 'Ventas', color: CHART.ember }]} />
          </div>
          <LineChart labels={labels} series={[{ name: 'Ventas', values: series.map((x) => x.revenue), color: CHART.ember, area: true }]} format={compact} bands={bands} />
        </Card>
        <Card className="p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-semibold">Ticket promedio</p>
            <Legend items={[{ name: 'Ticket', color: CHART.cheese }]} />
          </div>
          <LineChart labels={labels} series={[{ name: 'Ticket', values: series.map((x) => x.ticket), color: CHART.cheese }]} format={compact} bands={bands} />
        </Card>
        <Card className="p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-semibold">Clientes nuevos vs. recurrentes</p>
            <Legend items={[{ name: 'Nuevos', color: CHART.muted }, { name: 'Recurrentes', color: CHART.basil }]} />
          </div>
          <BarChart stacked labels={labels} series={[{ name: 'Nuevos', values: series.map((x) => x.newC), color: CHART.muted }, { name: 'Recurrentes', values: series.map((x) => x.retC), color: CHART.basil }]} />
        </Card>
        <Card className="p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-semibold">Pedidos</p>
            <Legend items={[{ name: 'Pedidos', color: CHART.light }]} />
          </div>
          <BarChart labels={labels} series={[{ name: 'Pedidos', values: series.map((x) => x.orders), color: CHART.light }]} />
        </Card>
      </div>
    </div>
  );
}
