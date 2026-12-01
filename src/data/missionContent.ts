import type { DecisionQuestion } from '../types';

/** Misión 01 — Diagnóstico de Ñamfri Burgers. */
export const M01_QUESTIONS: DecisionQuestion[] = [
  {
    id: 'product', prompt: '¿Cuál es realmente el producto de Ñamfri Burgers?',
    context: 'Pensá en lo que la persona compra, no solo en lo que sale de la plancha.',
    options: [
      { id: 'a', label: 'Hamburguesas', score: 55, why: 'es lo que físicamente se entrega', worksIf: 'solo necesitás una descripción del catálogo', risk: 'te deja compitiendo contra cualquier hamburguesería por precio' },
      { id: 'b', label: 'Una cena resuelta, de calidad artesanal, en 35 minutos', score: 95, why: 'describe el valor completo: producto + servicio + resultado para el cliente', worksIf: 'la operación cumple lo prometido', risk: 'obliga a cuidar la experiencia completa, no solo la receta' },
      { id: 'c', label: 'Comida rápida barata', score: 20, why: 'el delivery suele asociarse a comida rápida', worksIf: 'el negocio compitiera por precio', risk: 'contradice la carne molida en el día y el pan propio, que son costosos' },
    ],
  },
  {
    id: 'buyer', prompt: '¿Quién compra hoy en Ñamfri Burgers?',
    options: [
      { id: 'a', label: 'Todo el mundo que come burger', score: 20, why: 'técnicamente cualquiera podría comprar', worksIf: 'nunca como base para decidir mensajes', risk: 'no te dice a quién hablarle ni dónde encontrarlo' },
      { id: 'b', label: 'Tres grupos distintos: estudiantes, familias y profesionales jóvenes', score: 92, why: 'reconoce segmentos con motivaciones y tickets diferentes', worksIf: 'después priorizás uno para empezar', risk: 'si le hablás a los tres a la vez, el mensaje se diluye' },
      { id: 'c', label: 'Solo estudiantes, porque son los que más interactúan en redes', score: 45, why: 'la interacción es visible y fácil de medir', worksIf: 'los datos de pedidos confirmaran que son los principales compradores', risk: 'confundir quién da "like" con quién compra y paga más' },
    ],
  },
  {
    id: 'problem', prompt: '¿Qué problema le resuelve Ñamfri Burgers a su cliente?',
    options: [
      { id: 'a', label: '"No quiero cocinar, pero tampoco quiero comer cualquier cosa"', score: 95, why: 'une la necesidad funcional (resolver la comida) con la emocional (darse un gusto que valga la pena)', worksIf: 'la comunicación muestra calidad y rapidez juntas', risk: 'mínimo: es un problema amplio, conviene bajarlo a cada segmento' },
      { id: 'b', label: 'Tener hambre', score: 30, why: 'es la necesidad básica', worksIf: 'compitieras solo por cercanía', risk: 'cualquier opción resuelve el hambre; no explica por qué Ñamfri' },
      { id: 'c', label: 'Ahorrar plata', score: 25, why: 'el precio siempre importa', worksIf: 'Ñamfri fuera la opción más barata (no lo es)', risk: 'posicionarte en un atributo donde las cadenas te ganan' },
    ],
  },
  {
    id: 'differentiator', prompt: '¿Qué diferencia a Ñamfri Burgers de la competencia?',
    options: [
      { id: 'a', label: 'Que tiene Instagram y TikTok', score: 10, why: 'la presencia digital es visible', worksIf: 'la competencia no estuviera en redes (lo está)', risk: 'no es un diferencial: es un requisito mínimo' },
      { id: 'b', label: 'Carne molida en el día, pan brioche propio y delivery propio de 35 min', score: 95, why: 'son atributos concretos, verificables y difíciles de copiar para una cadena', worksIf: 'se comunican con pruebas (video, reseñas)', risk: 'si el delivery se atrasa, se pierde la mitad del diferencial' },
      { id: 'c', label: 'Que las burgers son ricas', score: 30, why: 'el sabor es lo que más importa al final', worksIf: 'la gente ya la hubiera probado', risk: 'todas las hamburgueserías dicen lo mismo: no ayuda a elegir' },
    ],
  },
  {
    id: 'objective', prompt: '¿Cuál debería ser el objetivo principal de marketing ahora?',
    context: 'Recordá: mucha gente conoce Ñamfri, pero pocos terminan comprando. El 54% de los pedidos entra por apps con 28% de comisión.',
    options: [
      { id: 'a', label: 'Ganar 10.000 seguidores en Instagram', score: 20, why: 'los seguidores son visibles y motivantes', worksIf: 'el problema fuera de visibilidad', risk: 'optimizar una métrica que no es el cuello de botella' },
      { id: 'b', label: 'Aumentar pedidos directos (web + WhatsApp) un 25% en 90 días', score: 96, why: 'es medible, tiene plazo y ataca conversión y comisión a la vez', worksIf: 'se mide el origen de cada pedido', risk: 'requiere mejorar la operación de WhatsApp, no solo publicar' },
      { id: 'c', label: 'Vender más a través de las apps de delivery', score: 40, why: 'las apps ya traen volumen', worksIf: 'la comisión fuera baja', risk: 'cada pedido por app deja 28% menos: crecer ahí erosiona el margen' },
    ],
  },
];
