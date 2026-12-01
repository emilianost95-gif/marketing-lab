import type { Business } from '../../types';
import { hashString, mulberry32, noise } from '../../utils/random';
import { clamp } from '../../utils/format';

/** Cada opción aporta multiplicadores; el informe final explica su impacto. */
export interface CampOption {
  id: string;
  label: string;
  detail?: string;
  reach?: number;
  ctr?: number;
  conv?: number;
  ticket?: number;
  note: string;
}

export type CampField = 'objective' | 'audience' | 'valueProp' | 'offer' | 'channel' | 'creative' | 'cta' | 'landing';

export const CAMP_FIELDS: Record<CampField, { title: string; hint: string; options: CampOption[] }> = {
  objective: {
    title: 'Objetivo', hint: '¿Qué tiene que pasar para que la campaña sea un éxito?',
    options: [
      { id: 'orders', label: 'Aumentar pedidos directos', detail: 'Web + WhatsApp, medido con código', conv: 1.15, note: 'Un objetivo medible y alineado con el problema real (conversión) enfoca todas las demás decisiones.' },
      { id: 'awareness', label: 'Que más gente nos conozca', reach: 1.3, ctr: 0.8, conv: 0.65, note: 'Ñamfri ya tiene visibilidad: este objetivo optimiza lo que no falta y deja la conversión igual.' },
      { id: 'followers', label: 'Ganar seguidores', reach: 1.15, ctr: 0.75, conv: 0.5, note: 'Los seguidores no son pedidos. Es una métrica intermedia que rara vez paga la campaña.' },
      { id: 'retention', label: 'Que los clientes vuelvan', reach: 0.6, conv: 1.35, note: 'Reactivar clientes es barato y efectivo, pero el techo de volumen es la base existente.' },
    ],
  },
  audience: {
    title: 'Público', hint: '¿A quién le hablás primero?',
    options: [
      { id: 'families', label: 'Familias (Carlos)', ctr: 1.0, conv: 1.15, ticket: 1.35, note: 'Ticket alto y decisión rápida el fin de semana: gran valor por pedido.' },
      { id: 'students', label: 'Estudiantes (Martina)', ctr: 1.25, conv: 0.85, ticket: 0.8, note: 'Mucha interacción y frecuencia, pero ticket bajo y alta sensibilidad a precio.' },
      { id: 'foodies', label: 'Amantes de la calidad (Sofía)', ctr: 1.05, conv: 1.1, ticket: 1.1, note: 'Encaja perfecto con la carne molida en el día, pero es un segmento más chico.' },
      { id: 'everyone', label: 'Todo el mundo', reach: 1.2, ctr: 0.75, conv: 0.75, note: 'Más alcance teórico, mensaje tibio: nadie se siente aludido.' },
      { id: 'past', label: 'Clientes anteriores', reach: 0.35, ctr: 1.8, conv: 1.7, ticket: 1.05, note: 'Ya confían en la marca: convierten mucho, pero son pocos.' },
    ],
  },
  valueProp: {
    title: 'Propuesta de valor', hint: 'La razón para elegirte',
    options: [
      { id: 'quality-speed', label: 'Carne molida hoy + en tu puerta en 35 min', ctr: 1.1, conv: 1.2, note: 'Específica, verificable y difícil de copiar para una cadena.' },
      { id: 'cheap', label: 'La más barata del centro', ctr: 1.1, conv: 1.0, ticket: 0.85, note: 'Contradice el diferencial de calidad y empuja el ticket hacia abajo.' },
      { id: 'generic', label: 'La mejor burger de la ciudad', ctr: 0.85, conv: 0.85, note: 'Genérica: la dice cualquier hamburguesería, no da razones para cambiar.' },
    ],
  },
  offer: {
    title: 'Oferta', hint: 'El empujón para actuar ahora',
    options: [
      { id: 'drink', label: 'Bebida 1,5 L gratis con Combo Familiar (vie–sáb)', ctr: 1.15, conv: 1.2, ticket: 1.05, note: 'Suma valor percibido sin tocar el precio y empuja el combo de mayor ticket.' },
      { id: '2x1', label: '2x1 en todas las burgers', ctr: 1.35, conv: 1.4, ticket: 0.55, note: 'Explota los pedidos pero el ingreso por pedido cae casi a la mitad y atrae cazadores de promo.' },
      { id: 'discount20', label: '20% de descuento en todo', ctr: 1.2, conv: 1.25, ticket: 0.8, note: 'Efectivo pero caro: el descuento sale directo del margen.' },
      { id: 'club', label: 'Club Ñamfri: la 6ª burger gratis', ctr: 1.0, conv: 1.1, ticket: 1.0, note: 'Excelente para recompra; como gancho de primera compra es débil.' },
      { id: 'none', label: 'Sin oferta', ctr: 0.9, conv: 0.9, note: 'Protege margen, pero sin urgencia muchos lo dejan "para otro día".' },
    ],
  },
  channel: {
    title: 'Canal principal', hint: 'Dónde ponés la plata',
    options: [
      { id: 'meta', label: 'Meta Ads (Instagram + Facebook)', note: 'Buena segmentación local y formato visual ideal para comida.' },
      { id: 'tiktok', label: 'TikTok Ads', note: 'Alcance barato entre jóvenes; intención de compra más baja.' },
      { id: 'google', label: 'Google (búsqueda local)', note: 'Captura a quien ya busca "hamburguesa cerca": alta intención, poco volumen.' },
      { id: 'influencer', label: 'Influencer local', note: 'Prueba social potente pero difícil de medir y de resultado variable.' },
      { id: 'broadcast', label: 'Difusión WhatsApp a la base propia', note: 'Casi gratis y muy efectivo con clientes anteriores; nulo para captar nuevos.' },
    ],
  },
  creative: {
    title: 'Creatividad', hint: 'Qué se ve',
    options: [
      { id: 'reel', label: 'Reel de la plancha', ctr: 1.3, conv: 1.05, note: 'El producto en movimiento frena el scroll y demuestra el diferencial.' },
      { id: 'ugc', label: 'Reseña de cliente real', ctr: 1.15, conv: 1.15, note: 'La prueba social baja la desconfianza de quien nunca probó.' },
      { id: 'offer', label: 'Placa con oferta y precio', ctr: 1.05, conv: 1.15, note: 'Clara para comprar, poco atractiva para frenar el scroll.' },
      { id: 'meme', label: 'Meme con audio viral', reach: 1.25, ctr: 1.1, conv: 0.65, note: 'Gran alcance, pero el producto y la oferta quedan en segundo plano.' },
    ],
  },
  cta: {
    title: 'CTA', hint: 'Qué le pedís que haga',
    options: [
      { id: 'whatsapp', label: '"Pedí por WhatsApp en 1 mensaje"', conv: 1.2, note: 'Acción concreta, canal conocido, cero fricción.' },
      { id: 'web', label: '"Pedí ahora en la web"', conv: 1.1, note: 'Claro y con carta completa; un paso más que WhatsApp.' },
      { id: 'follow', label: '"Seguinos"', conv: 0.5, note: 'No guía hacia la compra.' },
    ],
  },
  landing: {
    title: 'Landing / destino', hint: 'A dónde llega la persona',
    options: [
      { id: 'wa-prefilled', label: 'WhatsApp con mensaje precargado + carta con precios', conv: 1.25, note: 'Coherente con la oferta, en 1 toque y con precios visibles.' },
      { id: 'web-menu', label: 'Carta web con botón de pedido', conv: 1.1, ticket: 1.05, note: 'Muestra todo el menú: favorece agregar bebidas o postre.' },
      { id: 'ig-profile', label: 'Perfil de Instagram', conv: 0.6, note: 'La persona tiene que buscar la oferta: muchos abandonan.' },
      { id: 'app', label: 'App de delivery', conv: 1.15, ticket: 0.72, note: 'Cómoda, pero la comisión del 28% reduce el ingreso real.' },
    ],
  },
};

export const CONVERSION_TACTICS: CampOption[] = [
  { id: 'fast-reply', label: 'Respuesta en menos de 3 min (respuestas rápidas + turno dedicado)', conv: 1.3, note: 'Ataca la fuga principal de Ñamfri: el contacto que se enfría esperando.' },
  { id: 'tracking', label: 'Código de campaña ("VIERNES") para medir', conv: 1.0, note: 'No vende más por sí solo, pero te permite saber qué funcionó.' },
  { id: 'upsell', label: 'Upsell: sugerir postre o 2ª bebida', ticket: 1.08, note: 'Sube el ticket promedio sin costo de adquisición.' },
  { id: 'urgency', label: 'Urgencia real: "solo este viernes"', conv: 1.1, note: 'Reduce la postergación, siempre que sea verdad.' },
];

/** Base de cada canal por cada CLP invertido. */
const CHANNELS: Record<string, { cpm: number; ctr: number; conv: number; fits: Record<string, number>; fixedAudience?: number }> = {
  meta: { cpm: 3_000, ctr: 0.009, conv: 0.008, fits: { families: 1.1, students: 1.0, foodies: 1.05, everyone: 0.95, past: 1.1 } },
  tiktok: { cpm: 1_800, ctr: 0.007, conv: 0.0045, fits: { families: 0.65, students: 1.4, foodies: 0.9, everyone: 0.95, past: 0.8 } },
  google: { cpm: 20_000, ctr: 0.03, conv: 0.012, fits: { families: 1.15, students: 0.85, foodies: 1.2, everyone: 1.0, past: 0.9 } },
  influencer: { cpm: 1_600, ctr: 0.006, conv: 0.005, fits: { families: 0.8, students: 1.35, foodies: 1.15, everyone: 1.0, past: 0.7 } },
  broadcast: { cpm: 0, ctr: 0.06, conv: 0.03, fits: { families: 0.4, students: 0.4, foodies: 0.4, everyone: 0.3, past: 1.0 }, fixedAudience: 1_800 },
};

export interface CampaignConfig {
  choices: Partial<Record<CampField, string>>;
  tactics: string[];
  budget: number;
  hook: string;
  cta: string;
}

export interface Impact { label: string; decision: string; effect: number; note: string; kind: 'decision' | 'coherence' | 'copy' }

export interface CampaignResult {
  budget: number;
  spend: number;
  impressions: number;
  reach: number;
  clicks: number;
  orders: number;
  newCustomers: number;
  revenue: number;
  avgTicket: number;
  cac: number;
  roas: number;
  profit: number;
  score: number;
  impacts: Impact[];
  coherence: number;
}

const opt = (f: CampField, id?: string) => CAMP_FIELDS[f].options.find((o) => o.id === id) ?? CAMP_FIELDS[f].options[0];

/** Puntaje heurístico del copy escrito a mano. */
export function gradeCopy(hook: string, cta: string) {
  const h = hook.trim().toLowerCase(), c = cta.trim().toLowerCase();
  const checks = [
    { ok: h.length >= 12 && h.length <= 70, label: 'Hook breve (12–70 caracteres)' },
    { ok: /\?|hoy|viernes|ya|no cocines|cansad|hambre|35|min/.test(h), label: 'Hook con tensión o momento concreto' },
    { ok: /pedí|pedi|escrib|toc|reserv|compr|ped[ií]la|mand/.test(c), label: 'CTA con verbo de acción' },
    { ok: /whatsapp|web|link|mensaje|aquí|aca|acá/.test(c), label: 'CTA dice dónde / cómo' },
  ];
  const passed = checks.filter((x) => x.ok).length;
  return { checks, mult: 0.85 + passed * 0.06, passed };
}

export function simulateCampaign(cfg: CampaignConfig, business: Business, attempt = 0): CampaignResult {
  const rand = mulberry32(hashString(JSON.stringify(cfg) + business.id) + attempt * 65537);
  const c = cfg.choices;
  const channelId = c.channel ?? 'meta';
  const ch = CHANNELS[channelId];
  const audienceId = c.audience ?? 'families';
  const fit = ch.fits[audienceId] ?? 1;

  const fields = Object.keys(CAMP_FIELDS).filter((f) => f !== 'channel') as CampField[];
  const chosen = fields.map((f) => ({ field: f, o: opt(f, c[f]) }));
  const tactics = CONVERSION_TACTICS.filter((t) => cfg.tactics.includes(t.id));
  const all = [...chosen.map((x) => x.o), ...tactics];
  const m = (k: 'reach' | 'ctr' | 'conv' | 'ticket') => all.reduce((a, o) => a * (o[k] ?? 1), 1);

  // ── Coherencia entre piezas ──
  const coherence: Impact[] = [];
  const coh = (cond: boolean, effect: number, label: string, note: string) => { if (cond) coherence.push({ label, decision: 'Coherencia', effect, note, kind: 'coherence' }); };
  coh(audienceId === 'families' && c.offer === 'drink', 0.12, 'Familias + bebida con Combo Familiar', 'La oferta está pensada para el tamaño de pedido de ese público.');
  coh(audienceId === 'students' && (c.offer === '2x1' || c.offer === 'discount20'), 0.08, 'Estudiantes + promo de precio', 'Encaja con su sensibilidad a precio (aunque cuesta margen).');
  coh(c.valueProp === 'quality-speed' && c.offer === '2x1', -0.12, 'Premium + 2x1', 'Un mensaje de calidad con una oferta de liquidación confunde y abarata la marca.');
  coh(c.valueProp === 'cheap' && audienceId === 'foodies', -0.15, 'Precio bajo para amantes de la calidad', 'Le hablás de precio a quien busca calidad.');
  coh(c.cta === 'whatsapp' && c.landing === 'wa-prefilled', 0.1, 'CTA y destino alineados', 'Lo que pedís en el anuncio es exactamente lo que pasa al tocar.');
  coh(c.cta === 'whatsapp' && c.landing === 'ig-profile', -0.1, 'CTA dice WhatsApp, destino es el perfil', 'Promesa y destino no coinciden: fricción extra.');
  coh(channelId === 'broadcast' && audienceId !== 'past', -0.25, 'Difusión a quien no está en tu base', 'La difusión solo llega a tus contactos: no podés captar nuevos con ella.');
  coh(c.objective === 'retention' && audienceId === 'past', 0.12, 'Retención + clientes anteriores', 'Objetivo y público son lo mismo: máxima coherencia.');
  coh(c.objective === 'orders' && tactics.some((t) => t.id === 'fast-reply'), 0.08, 'Pedidos + respuesta rápida', 'Atacás la fuga real de Ñamfri en el mismo movimiento.');
  coh(c.creative === 'meme' && c.valueProp === 'quality-speed', -0.06, 'Meme + propuesta premium', 'El tono humorístico diluye el mensaje de calidad.');
  const cohMult = coherence.reduce((a, x) => a * (1 + x.effect), 1);

  const copy = gradeCopy(cfg.hook, cfg.cta);

  // ── Motor ──
  let spend = 0, impressions = 0;
  if (ch.fixedAudience) {
    spend = Math.min(cfg.budget, 20_000); // diseño + herramienta de difusión
    impressions = Math.round(ch.fixedAudience * (audienceId === 'past' ? 1 : 0.4));
  } else {
    spend = cfg.budget;
    impressions = Math.round((spend / ch.cpm) * 1000 * m('reach') * noise(rand, 0.05));
  }
  const reach = Math.round(impressions / (ch.fixedAudience ? 1 : 1.6));
  const ctr = clamp(ch.ctr * m('ctr') * fit * copy.mult * noise(rand, 0.06), 0.001, 0.6);
  const clicks = Math.round(impressions * ctr);
  const conv = clamp(ch.conv * m('conv') * fit * cohMult * noise(rand, 0.08), 0.002, 0.7);
  const orders = Math.round(clicks * conv);
  const avgTicket = business.avgTicket * m('ticket');
  const revenue = Math.round(orders * avgTicket);
  const newShare = audienceId === 'past' || channelId === 'broadcast' ? 0.15 : 0.72;
  const newCustomers = Math.max(0, Math.round(orders * newShare));
  const roas = spend ? revenue / spend : 0;
  const cac = newCustomers ? spend / newCustomers : spend;
  const profit = revenue * business.grossMargin - spend;

  // ── Informe de impacto por decisión (vs. neutro = 1) ──
  const impacts: Impact[] = chosen.map(({ field, o }) => {
    const effect = (o.reach ?? 1) * (o.ctr ?? 1) * (o.conv ?? 1) * (o.ticket ?? 1) - 1;
    return { label: CAMP_FIELDS[field].title, decision: o.label, effect, note: o.note, kind: 'decision' as const };
  });
  impacts.push({ label: 'Canal', decision: opt('channel', channelId).label, effect: fit - 1, note: `${opt('channel', channelId).note} Encaje con el público elegido: ${fit >= 1.1 ? 'alto' : fit >= 0.95 ? 'medio' : 'bajo'}.`, kind: 'decision' });
  tactics.forEach((t) => impacts.push({ label: 'Conversión', decision: t.label, effect: (t.conv ?? 1) * (t.ticket ?? 1) - 1, note: t.note, kind: 'decision' }));
  impacts.push({ label: 'Copy', decision: `${copy.passed}/4 buenas prácticas`, effect: copy.mult - 1, note: copy.checks.filter((x) => !x.ok).map((x) => `Falta: ${x.label.toLowerCase()}`).join(' · ') || 'Hook y CTA cumplen las buenas prácticas.', kind: 'copy' });
  impacts.push(...coherence);
  impacts.sort((a, b) => Math.abs(b.effect) - Math.abs(a.effect));

  // Puntaje: rentabilidad (ROAS vs 5) + coherencia estratégica + objetivo alineado
  const roasPart = clamp(Math.pow(roas / 5, 0.7), 0, 1) * 60;
  const cohPart = clamp(0.5 + coherence.reduce((a, x) => a + x.effect, 0) * 1.6, 0, 1) * 25;
  const objPart = c.objective === 'orders' || c.objective === 'retention' ? 15 : 5;
  const score = Math.round(clamp(roasPart + cohPart + objPart, 5, 100));

  return { budget: cfg.budget, spend, impressions, reach, clicks, orders, newCustomers, revenue, avgTicket, cac, roas, profit, score, impacts, coherence: cohMult };
}
