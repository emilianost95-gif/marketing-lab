import type { Business } from '../../types';
import { hashString, mulberry32, noise } from '../../utils/random';
import { clamp } from '../../utils/format';

interface Mod { cpm?: number; ctr?: number; conv?: number; revenue?: number }
export interface AdChoice extends Mod {
  id: string;
  label: string;
  detail: string;
  why: string;
  worksIf: string;
  risk: string;
}

export interface AdAudience {
  id: string;
  label: string;
  detail: string;
  size: number;
  cpm: number;
  ctr: number;
  conv: number;
  ticketMult: number;
}

export const AD_AUDIENCES: AdAudience[] = [
  { id: 'families', label: 'Familias 4 km', detail: '25–45 años, padres, radio de delivery', size: 38_000, cpm: 3_200, ctr: 0.013, conv: 0.035, ticketMult: 1.35 },
  { id: 'students', label: 'Estudiantes 6 km', detail: '18–24 años, universidades cercanas', size: 30_000, cpm: 2_400, ctr: 0.019, conv: 0.022, ticketMult: 0.78 },
  { id: 'broad', label: 'Toda la ciudad', detail: '18–65 años, sin intereses', size: 180_000, cpm: 1_800, ctr: 0.009, conv: 0.012, ticketMult: 1.0 },
  { id: 'retarget', label: 'Retargeting 60 días', detail: 'Interactuaron con Instagram o escribieron por WhatsApp', size: 9_000, cpm: 4_200, ctr: 0.024, conv: 0.06, ticketMult: 1.05 },
];

export const AD_OBJECTIVES: AdChoice[] = [
  { id: 'awareness', label: 'Reconocimiento', detail: 'Máximo de personas alcanzadas', cpm: 0.55, ctr: 0.6, conv: 0.45, why: 'querés que mucha gente vea la marca barato', worksIf: 'el problema es que no te conocen', risk: 'el algoritmo busca gente que mira, no que compra' },
  { id: 'traffic', label: 'Tráfico', detail: 'Clics al enlace', cpm: 0.8, ctr: 1.25, conv: 0.7, why: 'buscás clics baratos', worksIf: 'la página de destino convierte muy bien', risk: 'atrae clickeadores compulsivos con baja intención' },
  { id: 'messages', label: 'Mensajes', detail: 'Conversaciones en WhatsApp', cpm: 1.15, ctr: 1.0, conv: 1.35, why: 'optimizás hacia gente que inicia una conversación', worksIf: 'respondés rápido y con carta y precios', risk: 'impresiones más caras; si WhatsApp no convierte, se quema plata' },
  { id: 'sales', label: 'Ventas', detail: 'Compras registradas con píxel en la web', cpm: 1.3, ctr: 0.95, conv: 1.45, why: 'el algoritmo busca compradores reales', worksIf: 'tenés web con pedido online y píxel instalado', risk: 'con pocas ventas por semana el algoritmo no aprende' },
];

export const AD_CREATIVES: AdChoice[] = [
  { id: 'reel', label: 'Reel de la plancha', detail: 'Video 9 s, cheddar derritiéndose', ctr: 1.35, conv: 1.0, why: 'el video de producto frena el scroll', worksIf: 'se ve el producto en el primer segundo', risk: 'requiere buena producción' },
  { id: 'photo', label: 'Foto de producto', detail: 'Imagen estática', ctr: 1.0, conv: 1.0, why: 'simple y rápida de producir', worksIf: 'la foto es excelente', risk: 'se pierde entre miles de fotos de comida' },
  { id: 'offer', label: 'Placa con oferta', detail: '"Combo Familiar + bebida 1,5 L — $21.990"', ctr: 1.1, conv: 1.2, why: 'deja claro qué obtenés y cuánto cuesta', worksIf: 'la oferta es atractiva', risk: 'puede verse como aviso genérico' },
  { id: 'ugc', label: 'Reseña de cliente (UGC)', detail: 'Clienta real comiendo y opinando', ctr: 1.2, conv: 1.15, why: 'la prueba social reduce la desconfianza', worksIf: 'se ve auténtico, no actuado', risk: 'hay que conseguir y autorizar el contenido' },
];

export const AD_PLACEMENTS: AdChoice[] = [
  { id: 'advantage', label: 'Automático (Advantage+)', detail: 'Meta reparte entre ubicaciones', cpm: 1.0, ctr: 1.0, why: 'el algoritmo busca las ubicaciones más eficientes', worksIf: 'la creatividad sirve para varios formatos', risk: 'menos control sobre dónde aparece' },
  { id: 'feed', label: 'Solo feed', detail: 'Instagram + Facebook feed', cpm: 1.2, ctr: 1.1, why: 'formato clásico, más atención', worksIf: 'la creatividad es cuadrada o vertical 4:5', risk: 'impresiones más caras' },
  { id: 'reels', label: 'Solo Reels / Stories', detail: 'Pantalla completa vertical', cpm: 0.9, ctr: 1.05, why: 'formato inmersivo y más barato', worksIf: 'la creatividad es un video vertical', risk: 'una foto o placa horizontal rinde muy mal ahí' },
  { id: 'network', label: 'Audience Network', detail: 'Apps y sitios de terceros', cpm: 0.4, ctr: 0.7, conv: 0.3, why: 'impresiones muy baratas', worksIf: 'casi nunca para un negocio local', risk: 'clics accidentales en juegos y apps: tráfico basura' },
];

export const AD_DESTINATIONS: AdChoice[] = [
  { id: 'whatsapp', label: 'Enviar mensaje (WhatsApp)', detail: 'Abre chat con texto precargado', conv: 1.3, why: 'el canal donde ya venden, en 1 toque', worksIf: 'responden en menos de 3 minutos', risk: 'con 14 min de respuesta promedio, parte de la venta se enfría' },
  { id: 'web', label: 'Pedir ahora (web)', detail: 'Carta web con botón de pedido', conv: 1.1, why: 'la persona ve todo el menú y precios', worksIf: 'la web es rápida en móvil', risk: 'un paso más que WhatsApp' },
  { id: 'profile', label: 'Ver perfil de Instagram', detail: 'Lleva al perfil', conv: 0.5, why: 'la gente conoce más la marca', worksIf: 'el perfil tuviera el pedido destacado', risk: 'el usuario se dispersa y no compra' },
  { id: 'app', label: 'App de delivery', detail: 'Link a la app de terceros', conv: 1.2, revenue: 0.72, why: 'el pago y seguimiento son cómodos', worksIf: 'la app es el canal preferido del público', risk: 'pagás 28% de comisión: el ingreso neto cae mucho' },
];

export interface AdConfig {
  objective: string;
  creative: string;
  placement: string;
  destination: string;
  allocation: Record<string, number>; // audienceId → CLP
}

export interface AdSetResult {
  audience: AdAudience;
  spend: number;
  impressions: number;
  reach: number;
  frequency: number;
  clicks: number;
  orders: number;
  revenue: number;
  cpm: number;
  ctr: number;
  cpc: number;
  cpa: number;
  roas: number;
}

export interface AdResult {
  sets: AdSetResult[];
  total: Omit<AdSetResult, 'audience' | 'frequency'>;
  score: number;
  breakEvenRoas: number;
  profit: number;
  notes: string[];
}

const find = (list: AdChoice[], id: string) => list.find((x) => x.id === id) ?? list[0];

export function simulateAds(cfg: AdConfig, business: Business, attempt = 0): AdResult {
  const rand = mulberry32(hashString(JSON.stringify(cfg) + business.id) + attempt * 104729);
  const mods = [find(AD_OBJECTIVES, cfg.objective), find(AD_CREATIVES, cfg.creative), find(AD_PLACEMENTS, cfg.placement), find(AD_DESTINATIONS, cfg.destination)];
  const m = (k: keyof Mod) => mods.reduce((a, x) => a * (x[k] ?? 1), 1);
  let ctrMod = m('ctr');
  // Placa u foto en Reels/Stories: formato que no encaja
  if (cfg.placement === 'reels' && cfg.creative !== 'reel' && cfg.creative !== 'ugc') ctrMod *= 0.75;
  // "Ventas" sin web con píxel no tiene señal para optimizar
  let convMod = m('conv');
  if (cfg.objective === 'sales' && cfg.destination !== 'web') convMod *= 0.7;
  if (cfg.objective === 'messages' && cfg.destination !== 'whatsapp') convMod *= 0.75;

  const notes: string[] = [];
  const sets: AdSetResult[] = AD_AUDIENCES.filter((a) => (cfg.allocation[a.id] ?? 0) > 0).map((a) => {
    const spend = cfg.allocation[a.id];
    const cpm = a.cpm * m('cpm') * noise(rand, 0.06);
    const impressions = Math.round((spend / cpm) * 1000);
    const reach = Math.round(a.size * (1 - Math.exp(-impressions / (a.size * 1.2))));
    const frequency = reach ? impressions / reach : 0;
    // Fatiga: con frecuencia alta, el CTR cae.
    const fatigue = frequency > 1.6 ? 1 / (1 + (frequency - 1.6) * 0.35) : 1;
    if (frequency > 3) notes.push(`"${a.label}" se saturó: frecuencia ${frequency.toFixed(1)} — la misma gente vio el anuncio demasiadas veces.`);
    const ctr = a.ctr * ctrMod * fatigue * noise(rand, 0.08);
    const clicks = Math.round(impressions * ctr);
    const orders = Math.round(clicks * clamp(a.conv * convMod, 0.001, 0.3) * noise(rand, 0.12));
    const revenue = Math.round(orders * business.avgTicket * a.ticketMult * m('revenue'));
    return {
      audience: a, spend, impressions, reach, frequency, clicks, orders, revenue,
      cpm: impressions ? (spend / impressions) * 1000 : 0,
      ctr: impressions ? clicks / impressions : 0,
      cpc: clicks ? spend / clicks : 0,
      cpa: orders ? spend / orders : 0,
      roas: spend ? revenue / spend : 0,
    };
  });

  const t = sets.reduce(
    (acc, s) => ({ spend: acc.spend + s.spend, impressions: acc.impressions + s.impressions, reach: acc.reach + s.reach, clicks: acc.clicks + s.clicks, orders: acc.orders + s.orders, revenue: acc.revenue + s.revenue }),
    { spend: 0, impressions: 0, reach: 0, clicks: 0, orders: 0, revenue: 0 },
  );
  const total = {
    ...t,
    cpm: t.impressions ? (t.spend / t.impressions) * 1000 : 0,
    ctr: t.impressions ? t.clicks / t.impressions : 0,
    cpc: t.clicks ? t.spend / t.clicks : 0,
    cpa: t.orders ? t.spend / t.orders : 0,
    roas: t.spend ? t.revenue / t.spend : 0,
  };

  const breakEvenRoas = 1 / business.grossMargin;
  const profit = total.revenue * business.grossMargin - total.spend;
  if (cfg.destination === 'app') notes.push('Con app de delivery, el 28% de comisión se come buena parte del ingreso.');
  if (cfg.placement === 'network') notes.push('Audience Network trajo clics baratos, pero casi ninguno convirtió: tráfico de baja calidad.');
  if (total.roas < breakEvenRoas) notes.push(`ROAS bajo el equilibrio (${breakEvenRoas.toFixed(1)}): con un margen del ${Math.round(business.grossMargin * 100)}%, la campaña pierde plata en la primera compra.`);

  const score = Math.round(clamp(Math.pow(total.roas / 6, 0.7) * 100, 5, 100));
  return { sets, total, score, breakEvenRoas, profit, notes };
}
