import { cx } from '../../utils/format';

/** Marca de Marketing Lab: una porción de pizza estilizada como "gráfico de torta" con un sector activo. */
export function LabMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cx('size-8', className)} aria-hidden>
      <rect width="32" height="32" rx="9" fill="#17171c" />
      <circle cx="16" cy="16" r="9.5" fill="none" stroke="rgb(255 255 255 / 0.12)" strokeWidth="1.5" />
      <path d="M16 16 L16 6.5 A9.5 9.5 0 0 1 24.6 12 Z" fill="#ff5a36" />
      <circle cx="18.6" cy="10.6" r="0.9" fill="#0b0b0d" />
      <circle cx="16" cy="16" r="1.4" fill="#ececf0" />
    </svg>
  );
}

/** Ilustración elegante de pizza (vista cenital, trazo fino) para Luca Pizza. */
export function PizzaGlyph({ className, slices = 8, active = 1 }: { className?: string; slices?: number; active?: number }) {
  const r = 46;
  const paths = Array.from({ length: slices }, (_, i) => {
    const a0 = (i / slices) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i + 1) / slices) * Math.PI * 2 - Math.PI / 2;
    const x0 = 50 + r * Math.cos(a0), y0 = 50 + r * Math.sin(a0);
    const x1 = 50 + r * Math.cos(a1), y1 = 50 + r * Math.sin(a1);
    return { d: `M50 50 L${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1} Z`, on: i < active };
  });
  const toppings = [[38, 30], [62, 34], [70, 56], [52, 68], [30, 58], [44, 48], [58, 50], [34, 40]];
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <circle cx="50" cy="50" r="49" fill="none" stroke="rgb(245 196 81 / 0.35)" strokeWidth="1" />
      {paths.map((p, i) => (
        <path key={i} d={p.d} fill={p.on ? 'rgb(255 90 54 / 0.9)' : 'rgb(255 255 255 / 0.03)'} stroke="rgb(255 255 255 / 0.10)" strokeWidth="0.6" />
      ))}
      {toppings.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="3.2" fill="none" stroke="rgb(245 196 81 / 0.45)" strokeWidth="0.8" />
      ))}
    </svg>
  );
}
