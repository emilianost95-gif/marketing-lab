import type { CoachProvider } from './types';
import { LocalSocraticCoach } from './localCoach';
import { RemoteCoach } from './remoteCoach';

const endpoint = import.meta.env.VITE_COACH_ENDPOINT as string | undefined;

/** Si hay endpoint configurado usa la IA remota; si no, el coach local. */
export const coach: CoachProvider = endpoint ? new RemoteCoach(endpoint) : new LocalSocraticCoach();
export const fallbackCoach = new LocalSocraticCoach();
export type { CoachProvider };
