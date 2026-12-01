import { mulberry32, noise } from '../utils/random';

export interface DayData {
  date: Date;
  label: string;
  open: boolean;
  visits: number;
  orders: number;
  revenue: number;
  newCustomers: number;
  returningCustomers: number;
  adSpend: number;
  adOrders: number;
  adRevenue: number;
  /** Clientes nuevos que llegaron por anuncios (base del CAC) */
  adNewCustomers: number;
  phase: 'base' | 'promo' | 'whatsapp';
}

/** Patrón semanal de pedidos (0 = domingo). Lunes cerrado. */
const WEEKDAY_ORDERS = [26, 0, 14, 16, 18, 34, 36];

/**
 * Genera 180 días de datos coherentes (se muestran los últimos 90; los anteriores sirven de comparación) para Ñamfri Burgers.
 * Historia oculta que el usuario debe descubrir en la Misión 09:
 *  - Días 1–44: línea base.
 *  - Días 45–64: promo "2x1 martes y miércoles" → más pedidos y clientes nuevos, pero el ticket cae.
 *  - Días 65–90: se ordena WhatsApp (respuestas rápidas + carta con precios) → sube conversión y recompra sin más gasto.
 */
export function generateNamfriAnalytics(endDate = new Date()): DayData[] {
  const rand = mulberry32(20260922);
  const days: DayData[] = [];
  const end = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());

  for (let i = 179; i >= 0; i--) {
    const date = new Date(end);
    date.setDate(end.getDate() - i);
    const idx = 89 - i; // -90..89 (los 90 días previos sirven para comparar períodos)
    const dow = date.getDay();
    const phase: DayData['phase'] = idx < 44 ? 'base' : idx < 64 ? 'promo' : 'whatsapp';
    const open = WEEKDAY_ORDERS[dow] > 0;

    let orders = 0, ticket = 14_900, visits = 0, adSpend = 0, repeatShare = 0.31, adShare = 0.07;

    if (open) {
      const base = WEEKDAY_ORDERS[dow];
      visits = Math.round((base * 14.5) * noise(rand, 0.12));
      let conv = base / (base * 14.5); // ~6,9% base
      adSpend = Math.round((dow === 5 || dow === 6 ? 14_000 : 9_000) * noise(rand, 0.1));

      if (phase === 'promo') {
        const promoDay = dow === 2 || dow === 3;
        visits = Math.round(visits * (promoDay ? 1.55 : 1.12));
        conv *= promoDay ? 1.35 : 1.0;
        ticket = promoDay ? 10_400 : 14_300;
        adSpend = Math.round(adSpend * 1.45);
        repeatShare = 0.24; // entran muchos nuevos cazadores de promo
        adShare = 0.1;
      }
      if (phase === 'whatsapp') {
        visits = Math.round(visits * 1.04);
        conv *= 1.32; // menos fuga en WhatsApp
        ticket = 15_400; // se ve la carta completa → más upsell
        repeatShare = 0.39;
        adShare = 0.09;
      }
      orders = Math.max(0, Math.round(visits * conv * noise(rand, 0.1)));
    }

    const revenue = Math.round(orders * ticket * noise(rand, 0.04));
    const returningCustomers = Math.round(orders * repeatShare);
    const newCustomers = orders - returningCustomers;
    const adOrders = Math.round(orders * adShare);
    const adRevenue = Math.round(adOrders * ticket);
    const adNewCustomers = Math.round(adOrders * 0.8);

    days.push({
      date,
      label: date.toLocaleDateString('es-CL', { day: '2-digit', month: 'short' }),
      open, visits, orders, revenue, newCustomers, returningCustomers, adSpend, adOrders, adRevenue, adNewCustomers, phase,
    });
  }
  return days;
}

export interface Summary {
  revenue: number;
  orders: number;
  avgTicket: number;
  conversion: number;
  cac: number;
  cpa: number;
  roas: number;
  newCustomers: number;
  returningCustomers: number;
  adSpend: number;
  visits: number;
}

export function summarize(days: DayData[]): Summary {
  const s = days.reduce(
    (a, d) => ({
      revenue: a.revenue + d.revenue,
      orders: a.orders + d.orders,
      visits: a.visits + d.visits,
      newCustomers: a.newCustomers + d.newCustomers,
      returningCustomers: a.returningCustomers + d.returningCustomers,
      adSpend: a.adSpend + d.adSpend,
      adOrders: a.adOrders + d.adOrders,
      adRevenue: a.adRevenue + d.adRevenue,
      adNew: a.adNew + d.adNewCustomers,
    }),
    { revenue: 0, orders: 0, visits: 0, newCustomers: 0, returningCustomers: 0, adSpend: 0, adOrders: 0, adRevenue: 0, adNew: 0 },
  );
  return {
    revenue: s.revenue,
    orders: s.orders,
    visits: s.visits,
    avgTicket: s.orders ? s.revenue / s.orders : 0,
    conversion: s.visits ? s.orders / s.visits : 0,
    cac: s.adNew ? s.adSpend / s.adNew : 0,
    cpa: s.adOrders ? s.adSpend / s.adOrders : 0,
    roas: s.adSpend ? s.adRevenue / s.adSpend : 0,
    newCustomers: s.newCustomers,
    returningCustomers: s.returningCustomers,
    adSpend: s.adSpend,
  };
}

/** Agrupa por semana (para gráficos de 90 días). Agrupa desde el final y descarta la semana incompleta inicial. */
export function weekly(days: DayData[]) {
  const out: { label: string; revenue: number; orders: number; newCustomers: number; returningCustomers: number; ticket: number }[] = [];
  for (let i = days.length % 7; i < days.length; i += 7) {
    const chunk = days.slice(i, i + 7);
    const revenue = chunk.reduce((a, d) => a + d.revenue, 0);
    const orders = chunk.reduce((a, d) => a + d.orders, 0);
    out.push({
      label: chunk[0].label,
      revenue,
      orders,
      newCustomers: chunk.reduce((a, d) => a + d.newCustomers, 0),
      returningCustomers: chunk.reduce((a, d) => a + d.returningCustomers, 0),
      ticket: orders ? revenue / orders : 0,
    });
  }
  return out;
}
