import { BarChart3, BookOpen, Bot, Building2, FlaskConical, Home, LayoutGrid, Sandwich, Target, Trophy, type LucideIcon } from 'lucide-react';

export interface NavItem { to: string; label: string; icon: LucideIcon; end?: boolean }

export const NAV: NavItem[] = [
  { to: '/', label: 'Inicio', icon: Home, end: true },
  { to: '/misiones', label: 'Misiones', icon: Target },
  { to: '/aprender', label: 'Aprender', icon: BookOpen },
  { to: '/experimentos', label: 'Experimentos', icon: FlaskConical },
  { to: '/namfri', label: 'Ñamfri Burgers', icon: Sandwich },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/logros', label: 'Logros', icon: Trophy },
  { to: '/coach', label: 'Marketing Coach', icon: Bot },
  { to: '/mi-negocio', label: 'Mi negocio', icon: Building2 },
];

/** Barra inferior en móvil: 4 accesos + "Más" */
export const MOBILE_NAV: NavItem[] = [
  NAV[0], NAV[1], NAV[2], NAV[3],
  { to: '#more', label: 'Más', icon: LayoutGrid },
];
