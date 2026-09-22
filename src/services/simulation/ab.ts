import { hashString, mulberry32 } from '../../utils/random';

export const AB_VARIANTS = {
  A: { title: 'Pizza familiar + bebida gratis', angle: 'Oferta racional: más por el mismo precio' },
  B: { title: 'Hoy no cocines. Nosotros nos encargamos.', angle: 'Beneficio emocional: te sacás un problema de encima' },
} as const;

export const AB_DESIGNS = [
  { id: 'headline', label: 'Solo cambia el titular', detail: 'Misma foto, misma audiencia, mismo presupuesto, al mismo tiempo', points: 30, why: 'aislás una sola variable', worksIf: 'mantenés todo lo demás idéntico', risk: 'el efecto de un titular puede ser chico: necesitás volumen' },
  { id: 'everything', label: 'Titular + foto + color distintos', detail: 'Dos anuncios completamente diferentes', points: 8, why: 'buscás una diferencia grande', worksIf: 'solo querés explorar direcciones, no aprender por qué', risk: 'si gana uno, no sabés qué lo hizo ganar' },
  { id: 'sequential', label: 'A esta semana, B la próxima', detail: 'Uno después del otro', points: 12, why: 'es fácil de ejecutar', worksIf: 'las dos semanas fueran idénticas', risk: 'clima, quincena y feriados contaminan la comparación' },
] as const;

export const AB_METRICS = [
  { id: 'orders', label: 'Pedidos por cada 1.000 impresiones', points: 25, why: 'medís lo que le importa al negocio', worksIf: 'registrás de qué anuncio vino cada pedido', risk: 'requiere más volumen para ver diferencias' },
  { id: 'ctr', label: 'CTR (clics / impresiones)', points: 14, why: 'es rápida de medir', worksIf: 'como indicador temprano', risk: 'un anuncio puede ganar en clics y perder en ventas' },
  { id: 'likes', label: 'Likes', points: 4, why: 'es visible y fácil', worksIf: 'el objetivo fuera engagement', risk: 'los likes no pagan el arriendo' },
] as const;

export const AB_AUDIENCES = [
  { id: 'families', label: 'Familias 4 km' },
  { id: 'students', label: 'Estudiantes 6 km' },
  { id: 'mixed', label: 'Público mixto' },
] as const;

export const AB_BUDGETS = [
  { id: 'b20', label: 'CLP 20.000 (10k por variante)', total: 20_000, points: 4 },
  { id: 'b50', label: 'CLP 50.000 (25k por variante)', total: 50_000, points: 12 },
  { id: 'b100', label: 'CLP 100.000 (50k por variante)', total: 100_000, points: 20 },
] as const;

/** Tasas "verdaderas" (ocultas) por audiencia: por eso el ganador depende del contexto. */
const TRUE_RATES: Record<string, { A: { ctr: number; conv: number }; B: { ctr: number; conv: number } }> = {
  families: { A: { ctr: 0.016, conv: 0.0012 }, B: { ctr: 0.013, conv: 0.0027 } },
  students: { A: { ctr: 0.021, conv: 0.0018 }, B: { ctr: 0.012, conv: 0.0008 } },
  mixed: { A: { ctr: 0.017, conv: 0.0014 }, B: { ctr: 0.013, conv: 0.0014 } },
};

export interface AbSide { impressions: number; clicks: number; orders: number; likes: number; ctr: number; ordersPerK: number }
export interface AbResult { A: AbSide; B: AbSide; winner: 'A' | 'B' | 'none'; pValue: number; significant: boolean; lift: number; metric: string }

function binomial(rand: () => number, n: number, p: number) {
  // Aproximación normal (n grande)
  // Ruido algo menor que el binomial real (×0,6): mantiene la lección de volumen
  // sin que un solo intento dé falsos positivos con demasiada frecuencia.
  const mean = n * p, sd = Math.sqrt(n * p * (1 - p)) * 0.6;
  const u = 1 - rand(), v = rand();
  const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  return Math.max(0, Math.round(mean + z * sd));
}

function normalCdf(x: number) {
  // Abramowitz-Stegun
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const d = 0.3989423 * Math.exp((-x * x) / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return x > 0 ? 1 - p : p;
}

/** Test z de dos proporciones (dos colas). */
export function twoProportionP(x1: number, n1: number, x2: number, n2: number) {
  const p = (x1 + x2) / (n1 + n2);
  const se = Math.sqrt(p * (1 - p) * (1 / n1 + 1 / n2));
  if (!se) return 1;
  const z = (x1 / n1 - x2 / n2) / se;
  return 2 * (1 - normalCdf(Math.abs(z)));
}

export function simulateAb(opts: { audience: string; budget: number; metric: string; design: string }, attempt = 0): AbResult {
  const rand = mulberry32(hashString(JSON.stringify(opts)) + attempt * 31337);
  const rates = TRUE_RATES[opts.audience] ?? TRUE_RATES.mixed;
  const cpm = 3_000;
  const per = Math.round(((opts.budget / 2) / cpm) * 1000);
  // Test secuencial: la semana 2 tiene un sesgo (fin de mes) que infla a B
  const bias = opts.design === 'sequential' ? 1.25 : 1;
  const side = (r: { ctr: number; conv: number }, b = 1): AbSide => {
    const clicks = binomial(rand, per, r.ctr * b);
    const orders = binomial(rand, per, r.conv * b);
    const likes = binomial(rand, per, 0.012 + r.ctr * 0.3);
    return { impressions: per, clicks, orders, likes, ctr: clicks / per, ordersPerK: (orders / per) * 1000 };
  };
  const A = side(rates.A);
  const B = side(rates.B, bias);
  const key = opts.metric === 'ctr' ? 'clicks' : opts.metric === 'likes' ? 'likes' : 'orders';
  const pValue = twoProportionP(A[key], per, B[key], per);
  const significant = pValue < 0.05;
  const a = A[key], b = B[key];
  const winner = !significant ? 'none' : a > b ? 'A' : 'B';
  const lift = a ? (b - a) / a : 0;
  return { A, B, winner, pValue, significant, lift, metric: key };
}

/** Evalúa la calidad de la hipótesis escrita (heurística transparente). */
export function gradeHypothesis(text: string) {
  const t = text.toLowerCase();
  const checks = [
    { ok: t.length >= 40, label: 'Tiene desarrollo (40+ caracteres)' },
    { ok: /porque|ya que|debido/.test(t), label: 'Explica el porqué (razón sobre el cliente)' },
    { ok: /pedido|conversi|clic|ctr|venta|compra/.test(t), label: 'Nombra una métrica medible' },
    { ok: /familia|estudiante|padre|joven|cliente|público|persona/.test(t), label: 'Menciona a quién afecta' },
  ];
  return { checks, points: checks.filter((c) => c.ok).length * 5 };
}
