import type { Business } from '../types';

/**
 * LUCA PIZZA — caso ficticio pero coherente.
 * Todos los números cierran entre sí: pedidos × ticket = ventas, etc.
 */
export const LUCA_PIZZA: Business = {
  id: 'luca-pizza',
  name: 'Luca Pizza',
  industry: 'Gastronomía — pizzería urbana',
  product: 'Pizzas de masa madre fermentada 48 h, horneadas en horno de piedra',
  avgTicket: 14_900,
  audience: 'Estudiantes, jóvenes trabajadores y familias del sector centro',
  competitors: 'Pizzerías de barrio, cadenas (Domino’s, Papa John’s) y dark kitchens en apps',
  socials: 'Instagram (8.400 seguidores) · TikTok (2.100 seguidores)',
  budget: 300_000,
  grossMargin: 0.42,
};

export const LUCA_PROFILE = {
  tagline: 'Masa madre. Horno de piedra. En tu puerta en 35 minutos.',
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
    { name: 'Margherita', price: 10_990, share: 0.22 },
    { name: 'Pepperoni', price: 12_990, share: 0.28 },
    { name: 'Luca (burrata + prosciutto)', price: 15_990, share: 0.14 },
    { name: 'Familiar 4 sabores', price: 18_990, share: 0.24 },
    { name: 'Vegana de temporada', price: 12_490, share: 0.12 },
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
    'Producto claramente superior: masa madre 48 h y horno de piedra',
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
