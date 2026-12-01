// ─────────────────────────────────────────────────────────────
// Tipos de dominio de Marketing Lab
// ─────────────────────────────────────────────────────────────

/** Negocio sobre el que se trabaja: Ñamfri Burgers o uno creado por el usuario. */
export interface Business {
  id: string;
  name: string;
  industry: string;
  product: string;
  /** Precio / ticket promedio en CLP */
  avgTicket: number;
  audience: string;
  competitors: string;
  socials: string;
  /** Presupuesto mensual de marketing en CLP */
  budget: number;
  /** Margen bruto aproximado (0–1) — sirve para calcular rentabilidad real */
  grossMargin: number;
  isCustom?: boolean;
}

/** Una opción de decisión con feedback estructurado:
 *  "Elegiste X porque ___. Puede funcionar si ___, pero tiene este riesgo: ___." */
export interface DecisionOption {
  id: string;
  label: string;
  detail?: string;
  /** Puntaje 0–100 de calidad estratégica en ESTE contexto */
  score: number;
  why: string;
  worksIf: string;
  risk: string;
}

export interface DecisionQuestion {
  id: string;
  prompt: string;
  context?: string;
  options: DecisionOption[];
}

export type MissionId =
  | 'm01' | 'm02' | 'm03' | 'm04' | 'm05'
  | 'm06' | 'm07' | 'm08' | 'm09' | 'm10';

export interface MissionMeta {
  id: MissionId;
  number: string;
  title: string;
  subtitle: string;
  concepts: string[];
  /** XP máximo que otorga con 100 puntos */
  maxXp: number;
  minutes: number;
  /** Id de lección recomendada antes de jugar */
  lessonIds: string[];
}

export interface MissionResult {
  score: number;
  xpEarned: number;
  completedAt: string;
  attempts: number;
  /** Resumen libre que la misión quiera guardar (p.ej. propuesta de valor escrita) */
  summary?: Record<string, unknown>;
}

export interface Lesson {
  id: string;
  order: number;
  title: string;
  tagline: string;
  explanation: string[];
  example: { title: string; body: string };
  keyIdea: string;
  exercise: DecisionQuestion;
  missionId?: MissionId;
}

export interface LessonResult {
  score: number;
  optionId: string;
  completedAt: string;
}

export interface BadgeDef {
  id: string;
  name: string;
  description: string;
  /** Glifo corto (no emoji) mostrado en la insignia */
  glyph: string;
}

export interface LevelDef {
  level: number;
  name: string;
  minXp: number;
}

export interface ProgressState {
  version: 1;
  xp: number;
  missions: Partial<Record<MissionId, MissionResult>>;
  lessons: Record<string, LessonResult>;
  badges: Record<string, string>; // id → fecha ISO
  /** Días (YYYY-MM-DD) con actividad, para calcular rachas */
  activeDays: string[];
  experimentsRun: number;
  coachMessages: number;
  customBusinesses: Business[];
  activeBusinessId: string;
  onboarded: boolean;
}

export interface CoachMessage {
  role: 'user' | 'coach';
  text: string;
  at: number;
}

/** Contexto que se le pasa al Coach (local o IA remota). */
export interface CoachContext {
  business: Business;
  missionId?: MissionId;
  missionTitle?: string;
}
