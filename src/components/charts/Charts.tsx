import { useState } from 'react';
import { useElementWidth } from '../../hooks/useElementWidth';
import { cx } from '../../utils/format';

export interface Series {
  name: string;
  values: number[];
  color: string;
  /** Área rellena bajo la línea */
  area?: boolean;
  dashed?: boolean;
}

function niceMax(v: number) {
  if (v <= 0) return 1;
  const exp = Math.pow(10, Math.floor(Math.log10(v)));
  const f = v / exp;
  const nice = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
  return nice * exp;
}

/** Gráfico de líneas multi-serie, SVG puro, con tooltip al pasar el dedo/mouse. */
export function LineChart({ labels, series, height = 220, format = (n) => String(Math.round(n)), bands }: {
  labels: string[];
  series: Series[];
  height?: number;
  format?: (n: number) => string;
  /** Zonas sombreadas (p.ej. períodos de campaña) */
  bands?: { from: number; to: number; label: string; tone?: 'cheese' | 'basil' }[];
}) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const pad = { t: 12, r: 22, b: 26, l: 48 };
  const w = Math.max(0, width - pad.l - pad.r);
  const h = height - pad.t - pad.b;
  const max = niceMax(Math.max(...series.flatMap((s) => s.values), 0));
  const n = labels.length;
  const x = (i: number) => pad.l + (n <= 1 ? 0 : (i / (n - 1)) * w);
  const y = (v: number) => pad.t + h - (v / max) * h;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const labelEvery = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(w / 70))));

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left - pad.l;
    const i = Math.round((px / Math.max(1, w)) * (n - 1));
    setHover(i >= 0 && i < n ? i : null);
  };

  return (
    <div ref={ref} className="relative w-full select-none">
      {width > 0 && (
        <svg width={width} height={height} onPointerMove={onMove} onPointerLeave={() => setHover(null)} className="touch-pan-y">
          {bands?.map((b) => (
            <g key={b.label}>
              <rect x={x(b.from)} y={pad.t} width={Math.max(0, x(b.to) - x(b.from))} height={h} fill={b.tone === 'basil' ? 'rgb(62 207 142 / 0.06)' : b.tone === 'cheese' ? 'rgb(245 196 81 / 0.06)' : 'rgb(255 255 255 / 0.03)'} />
              <text x={x(b.from) + 6} y={pad.t + 12} className="fill-ink-500 font-mono text-[10px]">{b.label}</text>
            </g>
          ))}
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={pad.l + w} y1={y(t)} y2={y(t)} stroke="rgb(255 255 255 / 0.05)" />
              <text x={pad.l - 8} y={y(t) + 3} textAnchor="end" className="fill-ink-500 font-mono text-[10px]">{format(t)}</text>
            </g>
          ))}
          {labels.map((l, i) => i % labelEvery === 0 && (
            <text key={i} x={x(i)} y={height - 6} textAnchor="middle" className="fill-ink-500 font-mono text-[10px]">{l}</text>
          ))}
          {series.map((s) => {
            const d = s.values.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join(' ');
            return (
              <g key={s.name}>
                {s.area && (
                  <path d={`${d} L${x(n - 1)},${y(0)} L${x(0)},${y(0)} Z`} fill={s.color} opacity={0.1} />
                )}
                <path d={d} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={s.dashed ? '4 4' : undefined} />
              </g>
            );
          })}
          {hover !== null && (
            <g>
              <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={pad.t + h} stroke="rgb(255 255 255 / 0.15)" />
              {series.map((s) => <circle key={s.name} cx={x(hover)} cy={y(s.values[hover] ?? 0)} r={3.5} fill={s.color} stroke="var(--color-ink-900)" strokeWidth={2} />)}
            </g>
          )}
        </svg>
      )}
      {hover !== null && width > 0 && (
        <div
          className="pointer-events-none absolute top-1 z-10 rounded-lg border border-white/10 bg-ink-800/95 px-2.5 py-2 text-xs shadow-xl backdrop-blur"
          style={{ left: Math.min(Math.max(0, x(hover) - 70), width - 150), width: 150 }}
        >
          <p className="mb-1 font-mono text-ink-400">{labels[hover]}</p>
          {series.map((s) => (
            <p key={s.name} className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-ink-300"><span className="size-2 rounded-full" style={{ background: s.color }} />{s.name}</span>
              <span className="num text-ink-100">{format(s.values[hover] ?? 0)}</span>
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

/** Barras verticales (simples o apiladas). */
export function BarChart({ labels, series, height = 200, format = (n) => String(Math.round(n)), stacked }: {
  labels: string[]; series: Series[]; height?: number; format?: (n: number) => string; stacked?: boolean;
}) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const pad = { t: 10, r: 8, b: 26, l: 44 };
  const w = Math.max(0, width - pad.l - pad.r);
  const h = height - pad.t - pad.b;
  const n = labels.length;
  const totals = labels.map((_, i) => (stacked ? series.reduce((a, s) => a + (s.values[i] ?? 0), 0) : Math.max(...series.map((s) => s.values[i] ?? 0))));
  const max = niceMax(Math.max(...totals, 0));
  const slot = n ? w / n : 0;
  const barW = stacked ? slot * 0.62 : (slot * 0.7) / series.length;
  const y = (v: number) => pad.t + h - (v / max) * h;
  const labelEvery = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(w / 56))));

  return (
    <div ref={ref} className="relative w-full select-none">
      {width > 0 && (
        <svg width={width} height={height} onPointerLeave={() => setHover(null)}>
          {[0, 0.5, 1].map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={pad.l + w} y1={y(t * max)} y2={y(t * max)} stroke="rgb(255 255 255 / 0.05)" />
              <text x={pad.l - 8} y={y(t * max) + 3} textAnchor="end" className="fill-ink-500 font-mono text-[10px]">{format(t * max)}</text>
            </g>
          ))}
          {labels.map((l, i) => {
            const x0 = pad.l + i * slot + (slot - (stacked ? barW : barW * series.length)) / 2;
            let acc = 0;
            return (
              <g key={i} onPointerEnter={() => setHover(i)} className="cursor-default">
                <rect x={pad.l + i * slot} y={pad.t} width={slot} height={h} fill="transparent" />
                {series.map((s, si) => {
                  const v = s.values[i] ?? 0;
                  const top = stacked ? y(acc + v) : y(v);
                  const bottom = stacked ? y(acc) : y(0);
                  const bx = stacked ? x0 : x0 + si * barW;
                  acc += v;
                  return <rect key={s.name} x={bx} y={top} width={Math.max(1, barW - (stacked ? 0 : 2))} height={Math.max(0, bottom - top)} rx={stacked ? 2 : 3} fill={s.color} opacity={hover === null || hover === i ? 1 : 0.45} className="transition-opacity" />;
                })}
                {i % labelEvery === 0 && <text x={pad.l + i * slot + slot / 2} y={height - 6} textAnchor="middle" className="fill-ink-500 font-mono text-[10px]">{l}</text>}
              </g>
            );
          })}
        </svg>
      )}
      {hover !== null && width > 0 && (
        <div className="pointer-events-none absolute top-0 z-10 rounded-lg border border-white/10 bg-ink-800/95 px-2.5 py-2 text-xs shadow-xl" style={{ left: Math.min(Math.max(0, pad.l + hover * slot - 50), width - 150), width: 150 }}>
          <p className="mb-1 font-mono text-ink-400">{labels[hover]}</p>
          {series.map((s) => (
            <p key={s.name} className="flex justify-between gap-2"><span className="flex items-center gap-1.5 text-ink-300"><span className="size-2 rounded-sm" style={{ background: s.color }} />{s.name}</span><span className="num">{format(s.values[hover] ?? 0)}</span></p>
          ))}
        </div>
      )}
    </div>
  );
}

export function Legend({ items, className }: { items: { name: string; color: string; dashed?: boolean }[]; className?: string }) {
  return (
    <div className={cx('flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-400', className)}>
      {items.map((i) => (
        <span key={i.name} className="flex items-center gap-1.5">
          <span className="h-0.5 w-3.5 rounded" style={{ background: i.color, opacity: i.dashed ? 0.6 : 1 }} />
          {i.name}
        </span>
      ))}
    </div>
  );
}

export const CHART = {
  ember: '#ff5a36',
  basil: '#3ecf8e',
  cheese: '#f5c451',
  muted: '#6b6b76',
  light: '#c7c7cf',
};
