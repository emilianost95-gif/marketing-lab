const clpFmt = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 });
const numFmt = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 0 });

export const clp = (n: number) => clpFmt.format(Math.round(n));
export const num = (n: number) => numFmt.format(Math.round(n));
export const pct = (n: number, digits = 1) => `${(n * 100).toFixed(digits).replace('.', ',')}%`;
export const dec = (n: number, digits = 1) => n.toFixed(digits).replace('.', ',');

/** Formato compacto: 12.400 → 12,4k ; 1.250.000 → 1,3M */
export const compact = (n: number) => {
  const a = Math.abs(n);
  if (a >= 1_000_000) return `${dec(n / 1_000_000, 1)}M`;
  if (a >= 10_000) return `${dec(n / 1_000, 1)}k`;
  return num(n);
};

export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export const todayKey = (d = new Date()) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const cx = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(' ');
