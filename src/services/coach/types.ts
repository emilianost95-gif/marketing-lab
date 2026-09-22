import type { CoachContext, CoachMessage } from '../../types';

/**
 * Contrato del Coach. Hoy lo implementa un motor socrático local (sin red).
 * Para conectar una IA real, implementá esta interfaz (ver remoteCoach.ts) y
 * cambiá la selección en coach/index.ts — la UI no se entera.
 */
export interface CoachProvider {
  readonly name: string;
  readonly isRemote: boolean;
  reply(history: CoachMessage[], context: CoachContext): Promise<string>;
}
