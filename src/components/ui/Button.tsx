import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cx } from '../../utils/format';

type Variant = 'primary' | 'secondary' | 'ghost';

const styles: Record<Variant, string> = {
  primary:
    'bg-ember-500 text-ink-950 hover:bg-ember-400 shadow-[0_8px_24px_-8px_rgb(255_90_54/0.6)] disabled:bg-ink-700 disabled:text-ink-400 disabled:shadow-none',
  secondary: 'border border-white/10 bg-white/[0.04] text-ink-100 hover:bg-white/[0.08] hover:border-white/20 disabled:opacity-40',
  ghost: 'text-ink-300 hover:text-ink-100 hover:bg-white/[0.05] disabled:opacity-40',
};

const base =
  'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-500/50';

export function Button({ variant = 'primary', className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button className={cx(base, styles[variant], className)} {...rest}>
      {children}
    </button>
  );
}

export function ButtonLink({ to, variant = 'primary', className, children }: { to: string; variant?: Variant; className?: string; children: ReactNode }) {
  return (
    <Link to={to} className={cx(base, styles[variant], className)}>
      {children}
    </Link>
  );
}
