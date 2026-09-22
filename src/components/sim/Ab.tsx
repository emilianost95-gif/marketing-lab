import type { AbResult } from '../../services/simulation/ab';
import { Card, Pill } from '../ui/Primitives';
import { cx, dec, num, pct } from '../../utils/format';

export function AbResultCard({ ab }: { ab: AbResult }) {
  const rows = [
    { label: 'Impresiones', a: ab.A.impressions, b: ab.B.impressions, f: num },
    { label: 'Clics', a: ab.A.clicks, b: ab.B.clicks, f: num },
    { label: 'CTR', a: ab.A.ctr, b: ab.B.ctr, f: (n: number) => pct(n, 2) },
    { label: 'Pedidos', a: ab.A.orders, b: ab.B.orders, f: num },
    { label: 'Pedidos / 1.000 impr.', a: ab.A.ordersPerK, b: ab.B.ordersPerK, f: (n: number) => dec(n, 2) },
    { label: 'Likes', a: ab.A.likes, b: ab.B.likes, f: num },
  ];
  return (
    <Card className="p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="label">Resultados del experimento</p>
        <Pill tone={ab.significant ? 'basil' : 'cheese'}>{ab.significant ? `Ganador: ${ab.winner}` : 'Sin ganador claro'} · p = {dec(ab.pValue, 3)}</Pill>
      </div>
      <div className="space-y-3">
        {rows.map((r) => {
          const max = Math.max(r.a, r.b) || 1;
          return (
            <div key={r.label}>
              <p className="mb-1 text-xs text-ink-400">{r.label}</p>
              {(['A', 'B'] as const).map((k) => {
                const v = k === 'A' ? r.a : r.b;
                return (
                  <div key={k} className="mb-1 flex items-center gap-2">
                    <span className="num w-4 text-xs text-ink-500">{k}</span>
                    <div className="h-5 flex-1 overflow-hidden rounded bg-white/[0.04]">
                      <div className={cx('h-full rounded transition-all duration-1000', k === 'A' ? 'bg-cheese-400/70' : 'bg-ember-500/80')} style={{ width: `${(v / max) * 100}%` }} />
                    </div>
                    <span className="num w-16 text-right text-xs">{r.f(v)}</span>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-sm text-ink-300">
        {ab.significant
          ? `La diferencia en la métrica elegida es lo bastante grande para descartar el azar con 95% de confianza (${ab.lift >= 0 ? '+' : ''}${dec(ab.lift * 100, 0)}% de B frente a A).`
          : 'Con este volumen la diferencia podría ser azar. Pocas conversiones = mucha incertidumbre.'}
      </p>
    </Card>
  );
}
