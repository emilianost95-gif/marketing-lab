import { cx } from '../../utils/format';

/** Marca de Marketing Lab: un "gráfico de torta" con un sector activo. */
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

/** Ilustración de hamburguesa (trazo fino) para Ñamfri Burgers.
 *  `layers` = capas de relleno entre los panes; las primeras `active` se pintan (sirve para mostrar avance). */
export function BurgerGlyph({ className, layers = 6, active = 1 }: { className?: string; layers?: number; active?: number }) {
  const top = 46, bottom = 74;
  const h = (bottom - top) / layers;
  const stroke = 'rgb(255 255 255 / 0.10)';
  const seeds = [[34, 24], [46, 18], [58, 21], [68, 28], [40, 33], [54, 30], [28, 34]];
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <circle cx="50" cy="50" r="49" fill="none" stroke="rgb(245 196 81 / 0.35)" strokeWidth="1" />
      {/* pan de arriba */}
      <path d="M12 44 C12 20 88 20 88 44 Z" fill="rgb(255 255 255 / 0.03)" stroke="rgb(245 196 81 / 0.45)" strokeWidth="0.8" />
      {seeds.map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="2.2" ry="1.1" transform={`rotate(${(i * 37) % 60 - 30} ${x} ${y})`} fill="none" stroke="rgb(245 196 81 / 0.45)" strokeWidth="0.7" />
      ))}
      {/* capas: carne, queso, lechuga… */}
      {Array.from({ length: layers }, (_, i) => {
        const y = top + i * h;
        const on = i < active;
        return <rect key={i} x={i % 2 ? 11 : 13} y={y} width={i % 2 ? 78 : 74} height={h - 0.8} rx={h / 2} fill={on ? 'rgb(255 90 54 / 0.45)' : 'rgb(255 255 255 / 0.03)'} stroke={stroke} strokeWidth="0.6" />;
      })}
      {/* queso que chorrea */}
      <path d={`M30 ${top} l3 7 l3 -7 M62 ${top} l2.5 5 l2.5 -5`} fill="none" stroke="rgb(245 196 81 / 0.45)" strokeWidth="0.8" />
      {/* pan de abajo */}
      <path d={`M14 ${bottom + 1} H86 C86 86 14 86 14 ${bottom + 1} Z`} fill="rgb(255 255 255 / 0.03)" stroke="rgb(245 196 81 / 0.45)" strokeWidth="0.8" />
    </svg>
  );
}
