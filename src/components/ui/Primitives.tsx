import type { ReactNode } from 'react';
import { cx } from '../../utils/format';
import { useCountUp } from '../../hooks/useCountUp';

export function Card({ className, children, hover }: { className?: string; children: ReactNode; hover?: boolean }) {
  return <div className={cx('card', hover && 'card-hover', className)}>{children}</div>;
}

export function PageHeader({ eyebrow, title, description, actions }: { eyebrow?: string; title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-col gap-4 animate-rise sm:mb-8 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        {eyebrow && <p className="label mb-2 text-ember-400">{eyebrow}</p>}
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink-100 sm:text-4xl">{title}</h1>
        {description && <p className="mt-2 text-[15px] leading-relaxed text-ink-300">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function SectionTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="font-display text-lg font-semibold text-ink-100">{children}</h2>
      {aside}
    </div>
  );
}

export function Pill({ children, tone = 'neutral', className }: { children: ReactNode; tone?: 'neutral' | 'ember' | 'basil' | 'cheese' | 'danger'; className?: string }) {
  const tones = {
    neutral: 'border-white/10 bg-white/[0.04] text-ink-300',
    ember: 'border-ember-500/30 bg-ember-500/10 text-ember-300',
    basil: 'border-basil-500/30 bg-basil-500/10 text-basil-400',
    cheese: 'border-cheese-400/30 bg-cheese-400/10 text-cheese-400',
    danger: 'border-danger-400/30 bg-danger-400/10 text-danger-400',
  };
  return <span className={cx('inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium', tones[tone], className)}>{children}</span>;
}

export function ProgressBar({ value, className, tone = 'ember' }: { value: number; className?: string; tone?: 'ember' | 'basil' }) {
  return (
    <div className={cx('h-2 w-full overflow-hidden rounded-full bg-white/[0.06]', className)}>
      <div
        className={cx('h-full rounded-full transition-[width] duration-700 ease-out', tone === 'ember' ? 'bg-gradient-to-r from-ember-600 to-ember-400' : 'bg-gradient-to-r from-basil-500 to-basil-400')}
        style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }}
      />
    </div>
  );
}

/** Tarjeta de KPI con número animado. */
export function Stat({ label, value, format, delta, hint, className, lowerIsBetter }: {
  label: string; value: number; format: (n: number) => string; delta?: number; hint?: string; className?: string;
  /** Para costos (CAC, CPA): una baja se pinta en verde */
  lowerIsBetter?: boolean;
}) {
  const v = useCountUp(value);
  return (
    <div className={cx('card p-4', className)}>
      <p className="label">{label}</p>
      <p className="num mt-2 text-2xl font-semibold text-ink-100">{format(v)}</p>
      <div className="mt-1 flex items-center gap-2 text-xs">
        {delta !== undefined && Number.isFinite(delta) && (
          <span className={cx('num font-medium', (delta >= 0) !== Boolean(lowerIsBetter) ? 'text-basil-400' : 'text-danger-400')}>
            {delta >= 0 ? '▲' : '▼'} {Math.abs(delta * 100).toFixed(1).replace('.', ',')}%
          </span>
        )}
        {hint && <span className="text-ink-400">{hint}</span>}
      </div>
    </div>
  );
}

/** Anillo de puntaje 0–100 */
export function ScoreRing({ score, size = 120, label = 'Puntaje' }: { score: number; size?: number; label?: string }) {
  const v = useCountUp(score, 1100);
  const r = size / 2 - 8;
  const c = 2 * Math.PI * r;
  const color = score >= 80 ? 'var(--color-basil-500)' : score >= 55 ? 'var(--color-cheese-400)' : 'var(--color-ember-500)';
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgb(255 255 255 / 0.07)" strokeWidth={7} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v / 100)} />
      </svg>
      <div className="absolute text-center">
        <p className="num text-3xl font-semibold leading-none">{Math.round(v)}</p>
        <p className="label mt-1">{label}</p>
      </div>
    </div>
  );
}

export function Segmented<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return (
    <div className="inline-flex rounded-xl border border-white/10 bg-ink-850 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={cx('rounded-lg px-3 py-1.5 font-mono text-xs font-medium transition', value === o.value ? 'bg-white/10 text-ink-100' : 'text-ink-400 hover:text-ink-200')}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="text-sm font-medium text-ink-200">{label}</span>
        {hint && <span className="text-xs text-ink-500">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-3 p-10 text-center">
      <p className="font-display text-lg font-semibold">{title}</p>
      <p className="max-w-sm text-sm text-ink-400">{body}</p>
      {action}
    </div>
  );
}
