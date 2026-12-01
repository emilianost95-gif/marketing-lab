import type { Business } from '../types';

/**
 * ÑAMFRI BURGERS — caso ficticio pero coherente.
 * Todos los números cierran entre sí: pedidos × ticket = ventas, etc.
 */
export const NAMFRI: Business = {
  id: 'namfri-burgers',
  name: 'Ñamfri Burgers',
  industry: 'Gastronomía — hamburguesería urbana',
  product: 'Smash burgers de vacuno molido cada mañana, en pan brioche horneado en casa',
  avgTicket: 14_900,
  audience: 'Estudiantes, jóvenes trabajadores y familias del sector centro',
  competitors: 'Hamburgueserías de barrio, cadenas (McDonald’s, Burger King) y dark kitchens en apps',
  socials: 'Instagram (8.400 seguidores) · TikTok (2.100 seguidores)',
  budget: 300_000,
  grossMargin: 0.42,
};

export const NAMFRI_PROFILE = {
  tagline: 'Carne molida hoy. Pan brioche propio. En tu puerta en 35 minutos.',
  city: 'Sector centro, ciudad mediana del sur de Chile',
  founded: 2022,
  model: 'Delivery propio (radio 4 km) + retiro en local',
  hours: 'Martes a domingo · 18:00 – 23:30',
  channels: {
    contact: 'WhatsApp Business',
    sales: ['Web con carta', 'WhatsApp', 'Delivery propio', 'Apps de delivery (comisión 28%)'],
    social: ['Instagram', 'TikTok'],
  },
  objective: 'Aumentar los pedidos directos (web + WhatsApp) un 25% en 90 días',
  problem:
    'Mucha gente conoce la marca, pero pocos terminan comprando. El perfil crece, los pedidos directos no.',
  menu: [
    { name: 'Clásica Smash', price: 8_990, share: 0.22 },
    { name: 'Doble Cheddar', price: 10_990, share: 0.28 },
    { name: 'La Ñamfri (doble smash + tocino + salsa de la casa)', price: 12_990, share: 0.14 },
    { name: 'Combo Familiar (3 burgers + papas grandes)', price: 21_990, share: 0.24 },
    { name: 'Veggie de garbanzo y champiñón', price: 9_490, share: 0.12 },
  ],
  kpis: {
    monthlyOrders: 640,
    monthlySales: 9_536_000, // 640 × 14.900
    directShare: 0.46, // % de pedidos por web + WhatsApp (el resto por apps con comisión)
    repeatRate: 0.31,
    whatsappResponseMin: 14,
    igFollowers: 8_400,
    igMonthlyReach: 42_000,
    tiktokFollowers: 2_100,
    googleRating: 4.6,
    googleReviews: 312,
  },
  strengths: [
    'Producto claramente superior: carne molida en el día, smash a la plancha y pan brioche propio',
    'Buenas reseñas (4,6 en Google, 312 opiniones)',
    'Delivery propio: controla tiempos y evita el 28% de comisión de las apps',
  ],
  weaknesses: [
    'WhatsApp responde en 14 min promedio (en hora punta, hasta 30)',
    'La carta en Instagram no muestra precios ni cómo pedir',
    'El contenido es lindo pero casi nunca tiene una llamada a la acción',
    'Depende de apps de delivery para el 54% de los pedidos',
  ],
};

export const PERSONAS = [
  {
    id: 'martina',
    name: 'Martina',
    age: 22,
    role: 'Estudiante universitaria',
    initials: 'MA',
    traits: ['Compra delivery 2–3 veces al mes', 'Presupuesto limitado', 'Vive en Instagram y TikTok', 'Busca promociones y compartir con amigas'],
    ticket: 11_500,
    frequency: 2.5,
    channel: 'Instagram / TikTok',
    motivation: 'Plan barato y rico con amigas',
    size: 0.38,
  },
  {
    id: 'carlos',
    name: 'Carlos',
    age: 35,
    role: 'Trabajador, padre de dos',
    initials: 'CA',
    traits: ['Compra para su familia', 'Valora rapidez y calidad', 'Pide viernes y sábado', 'Usa WhatsApp e Instagram'],
    ticket: 21_800,
    frequency: 3,
    channel: 'WhatsApp / Instagram',
    motivation: 'Resolver la cena sin cocinar, sin sorpresas',
    size: 0.34,
  },
  {
    id: 'sofia',
    name: 'Sofía',
    age: 29,
    role: 'Profesional joven, vive sola',
    initials: 'SO',
    traits: ['Pide cuando trabaja tarde', 'Valora calidad e ingredientes', 'Le importa la experiencia', 'Descubre por reseñas y Google'],
    ticket: 15_900,
    frequency: 1.5,
    channel: 'Google / Instagram',
    motivation: 'Darse un gusto que valga la pena',
    size: 0.28,
  },
] as const;

export type PersonaId = (typeof PERSONAS)[number]['id'];
