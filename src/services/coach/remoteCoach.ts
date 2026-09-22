import type { CoachContext, CoachMessage } from '../../types';
import type { CoachProvider } from './types';

/**
 * Coach remoto (preparado, no activo por defecto).
 *
 * Por seguridad NO se llama a la API de IA directo desde el navegador (expondría la API key).
 * La idea es tener un endpoint propio (Netlify Function, Cloudflare Worker, etc.) que reciba
 * { system, messages } y devuelva { reply }. Configuralo con:
 *
 *   VITE_COACH_ENDPOINT=https://tu-sitio.netlify.app/.netlify/functions/coach
 */
export const SOCRATIC_SYSTEM_PROMPT = (ctx: CoachContext) => `
Sos "Marketing Coach", profesor de marketing digital que usa el método socrático.
Reglas:
- NUNCA des la respuesta de un ejercicio ni elijas una opción por el usuario.
- Respondé con 1 o 2 preguntas que lo hagan razonar, más una pista breve si está trabado.
- Usá datos del negocio para hacer preguntas concretas.
- Español rioplatense/chileno informal, frases cortas.
Negocio: ${ctx.business.name} — ${ctx.business.product}. Ticket promedio CLP ${ctx.business.avgTicket}.
Público: ${ctx.business.audience}. Presupuesto mensual CLP ${ctx.business.budget}. Margen ${Math.round(ctx.business.grossMargin * 100)}%.
${ctx.missionTitle ? `Misión actual: ${ctx.missionTitle}.` : ''}
`.trim();

export class RemoteCoach implements CoachProvider {
  readonly name = 'Coach IA';
  readonly isRemote = true;
  constructor(private endpoint: string) {}

  async reply(history: CoachMessage[], context: CoachContext): Promise<string> {
    const res = await fetch(this.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system: SOCRATIC_SYSTEM_PROMPT(context),
        messages: history.map((m) => ({ role: m.role === 'coach' ? 'assistant' : 'user', content: m.text })),
      }),
    });
    if (!res.ok) throw new Error(`Coach remoto respondió ${res.status}`);
    const data = (await res.json()) as { reply?: string };
    return data.reply ?? '¿Podés reformular la pregunta?';
  }
}
