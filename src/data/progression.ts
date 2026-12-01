import type { BadgeDef, LevelDef, MissionMeta } from '../types';

export const LEVELS: LevelDef[] = [
  { level: 1, name: 'Aprendiz', minXp: 0 },
  { level: 2, name: 'Estratega', minXp: 600 },
  { level: 3, name: 'Marketer', minXp: 1500 },
  { level: 4, name: 'Growth', minXp: 2800 },
  { level: 5, name: 'Marketing Specialist', minXp: 4200 },
];

export function levelFor(xp: number) {
  let current = LEVELS[0];
  for (const l of LEVELS) if (xp >= l.minXp) current = l;
  const next = LEVELS.find((l) => l.level === current.level + 1);
  const progress = next ? (xp - current.minXp) / (next.minXp - current.minXp) : 1;
  return { current, next, progress: Math.min(1, Math.max(0, progress)) };
}

export const MISSIONS: MissionMeta[] = [
  { id: 'm01', number: '01', title: 'Conocer el negocio', subtitle: 'Diagnóstico inicial de Ñamfri Burgers', concepts: ['Marketing fundamental'], maxXp: 300, minutes: 6, lessonIds: ['fundamentos'] },
  { id: 'm02', number: '02', title: 'Buyer persona', subtitle: 'Elegí a quién hablarle primero', concepts: ['Cliente ideal', 'Segmentación'], maxXp: 350, minutes: 8, lessonIds: ['cliente-ideal', 'segmentacion'] },
  { id: 'm03', number: '03', title: 'Propuesta de valor', subtitle: 'Por qué elegir Ñamfri y no otra', concepts: ['Propuesta de valor', 'Branding'], maxXp: 400, minutes: 10, lessonIds: ['propuesta-valor', 'branding'] },
  { id: 'm04', number: '04', title: 'Copywriting', subtitle: 'Hook, beneficio, oferta, CTA', concepts: ['Copywriting'], maxXp: 400, minutes: 10, lessonIds: ['copywriting'] },
  { id: 'm05', number: '05', title: 'Instagram', subtitle: 'Simulador de publicación', concepts: ['Redes sociales'], maxXp: 450, minutes: 8, lessonIds: ['redes-sociales'] },
  { id: 'm06', number: '06', title: 'Publicidad', subtitle: 'Simulador de Meta Ads', concepts: ['Publicidad digital', 'ROI / ROAS'], maxXp: 500, minutes: 12, lessonIds: ['publicidad', 'roi-roas'] },
  { id: 'm07', number: '07', title: 'Embudo', subtitle: 'Encontrá la fuga', concepts: ['Embudos de conversión', 'Landing pages'], maxXp: 450, minutes: 8, lessonIds: ['embudos', 'landing-pages'] },
  { id: 'm08', number: '08', title: 'A/B testing', subtitle: 'Hipótesis antes que opiniones', concepts: ['A/B testing'], maxXp: 450, minutes: 8, lessonIds: ['ab-testing'] },
  { id: 'm09', number: '09', title: 'Analytics', subtitle: 'Leer los datos sin engañarse', concepts: ['Métricas', 'Retención', 'Fidelización'], maxXp: 500, minutes: 12, lessonIds: ['metricas', 'retencion', 'fidelizacion'] },
  { id: 'm10', number: '10', title: 'Campaña completa', subtitle: 'Todo junto, con plata real (simulada)', concepts: ['Estrategia de marketing'], maxXp: 800, minutes: 15, lessonIds: ['estrategia'] },
];

export const missionById = (id: string) => MISSIONS.find((m) => m.id === id);

export const BADGES: BadgeDef[] = [
  { id: 'first-mission', name: 'Primer diagnóstico', description: 'Completaste tu primera misión.', glyph: '01' },
  { id: 'sharp', name: 'Criterio afilado', description: 'Sacaste 90+ en una misión.', glyph: '90' },
  { id: 'persona', name: 'Sabés a quién le hablás', description: 'Definiste un segmento prioritario.', glyph: 'BP' },
  { id: 'copy', name: 'Pluma de conversión', description: 'Completaste la misión de copywriting.', glyph: 'CTA' },
  { id: 'roas3', name: 'ROAS 3x', description: 'Una campaña simulada devolvió 3 veces o más lo invertido.', glyph: '3x' },
  { id: 'funnel', name: 'Cazador de fugas', description: 'Encontraste el cuello de botella del embudo.', glyph: 'FN' },
  { id: 'scientist', name: 'Método científico', description: 'Escribiste una hipótesis y corriste un A/B test.', glyph: 'A/B' },
  { id: 'lessons5', name: 'Base sólida', description: 'Completaste 5 lecciones.', glyph: 'L5' },
  { id: 'lessons16', name: 'Currículum completo', description: 'Completaste las 16 lecciones.', glyph: 'L16' },
  { id: 'lab', name: 'Laboratorista', description: 'Corriste 10 experimentos en el laboratorio.', glyph: 'LAB' },
  { id: 'streak3', name: 'Constancia', description: 'Racha de 3 días seguidos.', glyph: '3d' },
  { id: 'owner', name: 'Dueño de negocio', description: 'Creaste tu propio negocio en Marketing Lab.', glyph: 'MN' },
  { id: 'socratic', name: 'Buenas preguntas', description: 'Conversaste 5 veces con el Coach.', glyph: '?' },
  { id: 'all-missions', name: 'Campaña maestra', description: 'Completaste las 10 misiones.', glyph: '10' },
];
