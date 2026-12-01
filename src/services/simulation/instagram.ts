import type { Business } from '../../types';
import { hashString, mulberry32, noise } from '../../utils/random';
import { clamp } from '../../utils/format';

export interface IgOption {
  id: string;
  label: string;
  detail?: string;
  reach: number;   // multiplicador de alcance
  engage: number;  // multiplicador de interacción
  save: number;    // multiplicador de guardados
  click: number;   // multiplicador de clics
  convert: number; // multiplicador de conversión
  why: string;
  worksIf: string;
  risk: string;
}

export type IgField = 'concept' | 'hook' | 'text' | 'cta' | 'time' | 'audience';

export const IG_OPTIONS: Record<IgField, { title: string; hint: string; options: IgOption[] }> = {
  concept: {
    title: 'Imagen / concepto', hint: 'Lo primero que se ve en el feed',
    options: [
      { id: 'reel-plancha', label: 'Reel: smash chisporroteando en la plancha', detail: 'Video 9 s, cheddar derritiéndose', reach: 1.6, engage: 1.3, save: 1.1, click: 1.15, convert: 1.1, why: 'el video de comida en movimiento es el formato que más distribuye el algoritmo', worksIf: 'los primeros 2 segundos muestran el producto', risk: 'producirlo bien toma tiempo; un video oscuro rinde peor que una buena foto' },
      { id: 'foto', label: 'Foto de la burger cortada al medio', detail: 'Luz natural, fondo de madera', reach: 0.9, engage: 1.0, save: 1.0, click: 1.0, convert: 1.0, why: 'es simple, rápido y muestra el producto', worksIf: 'la foto es realmente apetitosa', risk: 'alcance limitado: las fotos estáticas distribuyen menos que los reels' },
      { id: 'meme', label: 'Meme / tendencia con humor', detail: 'Audio viral + texto', reach: 1.8, engage: 1.6, save: 0.6, click: 0.55, convert: 0.6, why: 'el humor se comparte mucho', worksIf: 'el objetivo es alcance o nuevos seguidores', risk: 'mucha gente lo ve, pocos piensan en comprar: el producto queda en segundo plano' },
      { id: 'backstage', label: 'Detrás de escena: moliendo la carne a las 8 AM', detail: 'El equipo preparando el día', reach: 1.2, engage: 1.2, save: 1.45, click: 0.95, convert: 1.05, why: 'demuestra el diferencial (proceso artesanal) en vez de afirmarlo', worksIf: 'se conecta con la propuesta de valor', risk: 'puede ser lento si no tiene un gancho fuerte' },
      { id: 'placa', label: 'Placa gráfica con promo y precio', detail: 'Texto grande, colores de marca', reach: 0.75, engage: 0.7, save: 0.8, click: 1.35, convert: 1.3, why: 'la información de compra está clarísima', worksIf: 'la oferta es atractiva de verdad', risk: 'parece un aviso: bajo alcance orgánico y poca interacción' },
    ],
  },
  hook: {
    title: 'Hook', hint: 'La primera línea / los primeros 2 segundos',
    options: [
      { id: 'question', label: '"¿Otra burger seca de cadena este viernes?"', reach: 1.15, engage: 1.2, save: 1.0, click: 1.1, convert: 1.05, why: 'la pregunta genera identificación y contraste', worksIf: 'el contenido muestra por qué la tuya no es aburrida', risk: 'si el resto no cumple la promesa, se siente clickbait' },
      { id: 'benefit', label: '"En tu puerta en 35 minutos. Caliente."', reach: 1.0, engage: 1.0, save: 1.0, click: 1.2, convert: 1.2, why: 'va directo al beneficio concreto', worksIf: 'la gente está en modo "quiero comer ya"', risk: 'menos curiosidad: funciona mejor en el momento de decisión' },
      { id: 'brand', label: '"Ñamfri Burgers presenta..."', reach: 0.75, engage: 0.8, save: 0.9, click: 0.85, convert: 0.9, why: 'refuerza el nombre de la marca', worksIf: 'la marca ya fuera muy deseada', risk: 'habla de vos, no de la persona: la gente sigue scrolleando' },
      { id: 'secret', label: '"El secreto de nuestra smash (molida hoy)"', reach: 1.1, engage: 1.15, save: 1.35, click: 1.0, convert: 1.0, why: 'la curiosidad retiene y el "secreto" se guarda', worksIf: 'se acompaña de contenido de proceso', risk: 'atrae curiosos más que compradores inmediatos' },
    ],
  },
  text: {
    title: 'Texto (caption)', hint: 'Lo que explica y convence',
    options: [
      { id: 'specific', label: 'Beneficio + prueba + precio', detail: '"Carne molida hoy, pan brioche propio. Combo Familiar $21.990, 35 min."', reach: 1.0, engage: 1.0, save: 1.1, click: 1.25, convert: 1.3, why: 'responde las preguntas de compra antes de que aparezcan', worksIf: 'es breve y escaneable', risk: 'menos "personalidad" que un texto emocional' },
      { id: 'story', label: 'Historia breve del parrillero', detail: 'Emocional, sin precio', reach: 1.05, engage: 1.25, save: 1.2, click: 0.95, convert: 0.9, why: 'construye marca y conexión', worksIf: 'se combina con otros posts más comerciales', risk: 'la gente se emociona pero no sabe cuánto sale ni cómo pedir' },
      { id: 'generic', label: '"La mejor burger de la ciudad 🍔🔥"', reach: 0.95, engage: 0.9, save: 0.8, click: 0.85, convert: 0.85, why: 'es corto y entusiasta', worksIf: 'nunca como texto principal', risk: 'cualquier hamburguesería dice lo mismo: no diferencia' },
    ],
  },
  cta: {
    title: 'Llamado a la acción', hint: 'Qué tiene que hacer la persona',
    options: [
      { id: 'whatsapp', label: '"Pedí por WhatsApp: link en bio, 1 mensaje y listo"', reach: 1.0, engage: 0.95, save: 1.0, click: 1.5, convert: 1.35, why: 'acción concreta, canal claro y baja fricción', worksIf: 'el link abre WhatsApp con mensaje precargado', risk: 'si WhatsApp responde lento, perdés la venta caliente' },
      { id: 'follow', label: '"Seguinos para más"', reach: 1.05, engage: 1.0, save: 0.9, click: 0.55, convert: 0.6, why: 'buscás crecer la audiencia', worksIf: 'el objetivo del post es crecer seguidores', risk: 'no guía a la compra' },
      { id: 'comment', label: '"Comentá tu burger favorita"', reach: 1.2, engage: 1.45, save: 1.0, click: 0.7, convert: 0.75, why: 'los comentarios empujan el alcance', worksIf: 'lo usás como post de engagement', risk: 'conversación sin ventas' },
      { id: 'none', label: 'Sin CTA', reach: 1.0, engage: 1.0, save: 1.0, click: 0.45, convert: 0.55, why: 'dejás que el contenido hable', worksIf: 'es contenido puro de marca', risk: 'la gente no hace lo que no le pedís' },
    ],
  },
  time: {
    title: 'Horario', hint: 'Cuándo sale el post',
    options: [
      { id: 'mon9', label: 'Lunes 09:00', reach: 0.8, engage: 0.85, save: 0.9, click: 0.6, convert: 0.4, why: 'hay gente conectada', worksIf: 'buscás recordación para más adelante', risk: 'el local está cerrado los lunes: nadie puede pedir' },
      { id: 'wed13', label: 'Miércoles 13:00', reach: 1.0, engage: 1.0, save: 1.0, click: 0.85, convert: 0.75, why: 'pico de uso al almuerzo', worksIf: 'querés instalar la idea para la noche', risk: 'abrís a las 18:00: el deseo se enfría' },
      { id: 'fri1830', label: 'Viernes 18:30', reach: 1.1, engage: 1.05, save: 0.95, click: 1.3, convert: 1.45, why: 'coincide con el momento de decidir la cena', worksIf: 'cocina y WhatsApp están listos para el pico', risk: 'más competencia publicando a la misma hora' },
      { id: 'sat2330', label: 'Sábado 23:30', reach: 0.95, engage: 1.1, save: 0.9, click: 0.8, convert: 0.3, why: 'hay antojo nocturno', worksIf: 'hubiera servicio a esa hora', risk: 'cerrás a las 23:30: generás deseo que no podés atender' },
    ],
  },
  audience: {
    title: 'Público foco', hint: 'A quién le hablás con este post',
    options: [
      { id: 'families', label: 'Familias (Carlos)', reach: 0.95, engage: 0.95, save: 1.0, click: 1.15, convert: 1.3, why: 'ticket alto y decisión rápida el fin de semana', worksIf: 'el mensaje habla de resolver la cena', risk: 'interactúan menos en redes: menos alcance orgánico' },
      { id: 'students', label: 'Estudiantes (Martina)', reach: 1.2, engage: 1.3, save: 1.0, click: 1.05, convert: 0.85, why: 'son muy activos en redes y comparten', worksIf: 'hay una oferta para compartir entre amigas', risk: 'sensibles al precio: convierten menos sin promo' },
      { id: 'everyone', label: 'Todos', reach: 1.05, engage: 0.9, save: 0.9, click: 0.85, convert: 0.8, why: 'maximizás la audiencia potencial', worksIf: 'el mensaje es muy universal', risk: 'nadie se siente aludido: mensaje tibio' },
    ],
  },
};

export type IgChoices = Partial<Record<IgField, string>>;

export interface IgResult {
  reach: number;
  impressions: number;
  likes: number;
  comments: number;
  saves: number;
  shares: number;
  clicks: number;
  orders: number;
  revenue: number;
  engagementRate: number;
  score: number;
  best: { field: IgField; option: IgOption };
  worst: { field: IgField; option: IgOption };
}

const pick = (field: IgField, id?: string) => IG_OPTIONS[field].options.find((o) => o.id === id) ?? IG_OPTIONS[field].options[0];

/** Combinaciones que se potencian o se contradicen (coherencia). */
function synergy(c: IgChoices) {
  let s = 1;
  if (c.audience === 'families' && c.time === 'fri1830') s *= 1.15;
  if (c.audience === 'students' && c.concept === 'meme') s *= 1.1;
  if (c.concept === 'placa' && c.cta === 'whatsapp') s *= 1.08;
  if (c.concept === 'meme' && c.text === 'specific') s *= 0.92; // tono inconsistente
  if (c.hook === 'benefit' && c.cta === 'whatsapp') s *= 1.08;
  return s;
}

/** Calidad 0–1 de la combinación: promedio de cada decisión vs. la mejor de su grupo, más sinergias. */
function decisionQuality(c: IgChoices) {
  const fields = Object.keys(IG_OPTIONS) as IgField[];
  const v = (o: IgOption) => o.click * o.convert;
  const mean = fields.reduce((acc, f) => {
    const best = Math.max(...IG_OPTIONS[f].options.map(v));
    return acc + v(pick(f, c[f])) / best;
  }, 0) / fields.length;
  return Math.pow(mean, 1.2) * Math.min(1.08, synergy(c));
}

export function simulateInstagram(c: IgChoices, business: Business, followers = 8_400, attempt = 0): IgResult {
  const rand = mulberry32(hashString(JSON.stringify(c) + business.id) + attempt * 7919);
  const opts = (Object.keys(IG_OPTIONS) as IgField[]).map((f) => ({ field: f, option: pick(f, c[f]) }));
  const prod = (k: keyof Pick<IgOption, 'reach' | 'engage' | 'save' | 'click' | 'convert'>) =>
    opts.reduce((a, o) => a * o.option[k], 1);
  const syn = synergy(c);

  const reach = Math.round(followers * 0.32 * prod('reach') * noise(rand, 0.1));
  const impressions = Math.round(reach * (1.3 + rand() * 0.15));
  const engageBase = 0.045 * prod('engage');
  const likes = Math.round(reach * engageBase * noise(rand, 0.1));
  const comments = Math.round(likes * 0.06 * noise(rand, 0.2));
  const saves = Math.round(reach * 0.006 * prod('save') * noise(rand, 0.15));
  const shares = Math.round(reach * 0.004 * prod('engage') * noise(rand, 0.2));
  const clicks = Math.round(reach * 0.004 * prod('click') * syn * noise(rand, 0.1));
  const convRate = clamp(0.035 * prod('convert') * syn, 0.01, 0.6);
  const orders = Math.round(clicks * convRate * noise(rand, 0.12));
  const revenue = orders * business.avgTicket;

  // Puntaje: pedidos esperados vs. el techo de la mejor combinación posible.
  // Puntaje: calidad de cada decisión (clic × conversión) frente a la mejor opción de su grupo,
  // ajustado por sinergias. Es más justo que comparar pedidos absolutos (que dependen del azar).
  const score = Math.round(clamp(decisionQuality(c) * 100, 8, 100));

  const scored = opts.map((o) => ({ ...o, v: o.option.click * o.option.convert }));
  scored.sort((a, b) => b.v - a.v);
  return {
    reach, impressions, likes, comments, saves, shares, clicks, orders, revenue,
    engagementRate: reach ? (likes + comments + saves + shares) / reach : 0,
    score,
    best: scored[0],
    worst: scored[scored.length - 1],
  };
}
