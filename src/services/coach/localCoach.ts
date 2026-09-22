import type { CoachContext, CoachMessage } from '../../types';
import type { CoachProvider } from './types';

/**
 * Coach socrático local: detecta la intención del mensaje con reglas simples
 * y responde con PREGUNTAS que obligan a razonar. Nunca da la respuesta de la misión.
 */
interface Rule {
  id: string;
  test: RegExp;
  replies: ((ctx: CoachContext) => string)[];
}

const RULES: Rule[] = [
  {
    id: 'answer-request',
    test: /(cu[aá]l es la (respuesta|correcta)|dame la respuesta|decime (cu[aá]l|la respuesta)|qu[eé] opci[oó]n (elijo|es)|resolv[eé]lo)/i,
    replies: [
      () => 'No te voy a dar la respuesta — te voy a ayudar a llegar. ¿Qué opciones ya descartaste y por qué?',
      (c) => `Probemos al revés: si fueras el dueño de ${c.business.name} y esta decisión saliera mal, ¿qué sería lo primero que te preocuparía perder?`,
    ],
  },
  {
    id: 'everyone',
    test: /(todos|todo el mundo|a todos|p[uú]blico general|cualquiera)/i,
    replies: [
      () => '¿Qué ventaja tendría apuntar a todos? ¿Y qué problema podría generar con un presupuesto limitado?',
      (c) => `Si tu mensaje le habla a todos, ¿quién se siente aludido de verdad? Pensá en una persona concreta que compraría en ${c.business.name} este viernes.`,
    ],
  },
  {
    id: 'discount',
    test: /(descuento|2x1|promo|oferta|barat|rebaja|gratis)/i,
    replies: [
      (c) => `Antes de bajar el precio: con un margen de ~${Math.round(c.business.grossMargin * 100)}%, ¿cuántos pedidos extra necesitás para compensar ese descuento?`,
      () => '¿Esta oferta atrae al cliente que querés conservar, o al que se va cuando termine la promo?',
      () => '¿Hay una forma de sumar valor (algo gratis que te cueste poco) en vez de restar precio? ¿Qué diferencia habría en la percepción de la marca?',
    ],
  },
  {
    id: 'more-ads',
    test: /(m[aá]s (publicidad|anuncios|ads|presupuesto|alcance|visibilidad)|invertir m[aá]s|pagar m[aá]s)/i,
    replies: [
      () => 'Si hoy de cada 100 personas interesadas compran pocas, ¿qué pasa si traés el doble de personas al mismo proceso?',
      () => '¿Dónde exactamente se pierde la gente hoy? ¿Antes o después de mostrar interés?',
    ],
  },
  {
    id: 'roas',
    test: /(roas|roi|rentab|ganancia|margen|cac|cpa)/i,
    replies: [
      (c) => `Si el margen es del ${Math.round(c.business.grossMargin * 100)}%, ¿qué ROAS necesitás solo para no perder plata en la primera compra? ¿Cómo lo calcularías?`,
      () => '¿Ese cliente compra una sola vez o vuelve? ¿Cómo cambia eso lo que podés pagar por conseguirlo?',
    ],
  },
  {
    id: 'funnel',
    test: /(embudo|funnel|conversi[oó]n|fuga|abandon|whatsapp)/i,
    replies: [
      () => 'No mires solo los números absolutos. ¿Qué porcentaje pasa de cada etapa a la siguiente? ¿Cuál de esas tasas te sorprende?',
      () => 'Ponete en el lugar de alguien que ya escribió por WhatsApp con hambre: ¿qué lo haría abandonar en los próximos 5 minutos?',
    ],
  },
  {
    id: 'copy',
    test: /(copy|texto|hook|t[ií]tulo|titular|cta|llamado)/i,
    replies: [
      () => 'Leé tu texto como si fueras Carlos, cansado un viernes a las 19:00. ¿En qué palabra dejarías de leer?',
      () => '¿Tu CTA dice exactamente qué hacer y dónde? ¿Cuántos toques hay entre leerlo y pedir?',
      () => '¿Tu frase habla de la marca o de la persona que la lee? Probá reescribirla empezando por "vos".',
    ],
  },
  {
    id: 'persona',
    test: /(martina|carlos|sof[ií]a|persona|segment|p[uú]blico|cliente ideal|estudiante|familia)/i,
    replies: [
      () => 'Compará los segmentos en tres ejes: cuánto gastan por pedido, cada cuánto piden y qué tan fácil es alcanzarlos. ¿Cuál gana en dos de tres?',
      (c) => `¿Qué segmento valora más lo que ${c.business.name} hace distinto? ¿Y cuál solo te compararía por precio?`,
    ],
  },
  {
    id: 'ab',
    test: /(a\/b|ab test|test|experimento|hip[oó]tesis|variante)/i,
    replies: [
      () => 'Si cambiás dos cosas a la vez y gana una versión, ¿cómo sabés cuál de los dos cambios lo causó?',
      () => '¿Cuántos pedidos necesitarías ver para creer que la diferencia no es suerte? ¿5? ¿50?',
    ],
  },
  {
    id: 'instagram',
    test: /(instagram|tiktok|reel|post|publicaci|red(es)? social|horario|seguidores|likes)/i,
    replies: [
      () => '¿Cuál es el objetivo de esta publicación: que te descubran, que te recuerden o que te compren? ¿Qué métrica lo mediría?',
      (c) => `¿A qué hora decide la cena la persona a la que le hablás? ¿Y a qué hora abre ${c.business.name}?`,
    ],
  },
  {
    id: 'confused',
    test: /(no entiendo|no s[eé]|estoy perdid|ayuda|no se me ocurre|help)/i,
    replies: [
      (c) => `Arranquemos simple: ¿qué problema principal tiene ${c.business.name} hoy, en una sola frase?`,
      () => 'Está bien no saber. ¿Qué información te falta para decidir? Nombrá una sola.',
    ],
  },
];

const GENERIC: ((c: CoachContext) => string)[] = [
  () => 'Interesante. ¿Qué evidencia tenés de que eso va a funcionar? ¿Qué dato lo confirmaría o lo refutaría?',
  (c) => `¿Qué tendría que ser verdad sobre los clientes de ${c.business.name} para que esa idea funcione?`,
  () => '¿Cuál es el riesgo principal de ese enfoque? Y si pasa, ¿cómo te darías cuenta rápido?',
  () => 'Si tuvieras que explicárselo al dueño en 10 segundos, ¿qué le dirías? ¿Te convencería?',
];

function pickVariant<T>(list: T[], seed: number): T {
  return list[seed % list.length];
}

export class LocalSocraticCoach implements CoachProvider {
  readonly name = 'Coach local (socrático)';
  readonly isRemote = false;
  private used = new Map<string, number>();

  async reply(history: CoachMessage[], context: CoachContext): Promise<string> {
    const last = [...history].reverse().find((m) => m.role === 'user');
    const text = last?.text ?? '';
    // Pequeña pausa para que se sienta una conversación, no un eco.
    await new Promise((r) => setTimeout(r, 450 + Math.min(900, text.length * 8)));

    const rule = RULES.find((r) => r.test.test(text));
    const key = rule?.id ?? 'generic';
    const n = this.used.get(key) ?? 0;
    this.used.set(key, n + 1);

    let body = rule ? pickVariant(rule.replies, n)(context) : pickVariant(GENERIC, n)(context);
    if (context.missionTitle && n === 0 && history.filter((m) => m.role === 'user').length === 1) {
      body = `Estás en la misión "${context.missionTitle}". ${body}`;
    }
    return body;
  }
}
