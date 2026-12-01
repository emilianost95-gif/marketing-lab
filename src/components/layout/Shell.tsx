import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Flame, X } from 'lucide-react';
import { NAV, MOBILE_NAV } from './nav';
import { LabMark } from './Brand';
import { useProgress } from '../../context/ProgressContext';
import { cx } from '../../utils/format';
import { ProgressBar } from '../ui/Primitives';
import { CoachDrawer } from '../coach/CoachDrawer';
import { Toasts } from './Toasts';
import { Welcome } from './Welcome';

function LevelBlock() {
  const { level, state, streak, business } = useProgress();
  return (
    <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
      <div className="flex items-center justify-between">
        <p className="label">Nivel {String(level.current.level).padStart(2, '0')}</p>
        {streak > 0 && (
          <span className="flex items-center gap-1 font-mono text-[11px] text-cheese-400"><Flame className="size-3" />{streak}d</span>
        )}
      </div>
      <p className="mt-0.5 font-display text-sm font-semibold">{level.current.name}</p>
      <ProgressBar value={level.progress} className="mt-2.5 h-1.5" />
      <p className="num mt-1.5 text-[11px] text-ink-500">{state.xp.toLocaleString('es-CL')} XP{level.next ? ` / ${level.next.minXp.toLocaleString('es-CL')}` : ''}</p>
      <p className="mt-2 truncate border-t border-white/[0.06] pt-2 text-[11px] text-ink-500">Negocio activo: <span className="text-ink-300">{business.name}</span></p>
    </div>
  );
}

function SideLink({ item }: { item: (typeof NAV)[number] }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        cx(
          'group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition',
          isActive ? 'bg-white/[0.07] text-ink-100' : 'text-ink-400 hover:bg-white/[0.04] hover:text-ink-200',
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon className={cx('size-4', isActive ? 'text-ember-400' : 'text-ink-500 group-hover:text-ink-300')} />
          {item.label}
        </>
      )}
    </NavLink>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const [more, setMore] = useState(false);
  const loc = useLocation();
  const { level } = useProgress();
  useEffect(() => setMore(false), [loc.pathname]);

  return (
    <div className="min-h-dvh">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-white/[0.06] bg-ink-950/70 p-4 pt-[calc(1rem+env(safe-area-inset-top))] backdrop-blur-xl lg:flex">
        <NavLink to="/" className="mb-6 flex items-center gap-2.5 px-1">
          <LabMark />
          <div>
            <p className="font-display text-[15px] font-semibold leading-none tracking-tight">Marketing Lab</p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500">Caso: Ñamfri Burgers</p>
          </div>
        </NavLink>
        <nav className="flex-1 space-y-0.5 overflow-y-auto">
          {NAV.map((n) => <SideLink key={n.to} item={n} />)}
        </nav>
        <LevelBlock />
      </aside>

      {/* Top bar móvil */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/[0.06] bg-ink-950/80 px-4 pb-3 pt-[calc(0.75rem+env(safe-area-inset-top))] backdrop-blur-xl lg:hidden">
        <NavLink to="/" className="flex items-center gap-2">
          <LabMark className="size-7" />
          <span className="font-display text-[15px] font-semibold tracking-tight">Marketing Lab</span>
        </NavLink>
        <NavLink to="/logros" className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] py-1 pl-2.5 pr-1">
          <span className="font-mono text-[11px] text-ink-300">{level.current.name}</span>
          <span className="num grid size-6 place-items-center rounded-full bg-ember-500 text-[11px] font-bold text-ink-950">{level.current.level}</span>
        </NavLink>
      </header>

      <main className="px-4 pb-28 pt-6 sm:px-6 lg:ml-64 lg:px-10 lg:pb-16 lg:pt-[calc(2.5rem+env(safe-area-inset-top))]">
        <div className="mx-auto max-w-6xl">{children}</div>
        <footer className="mx-auto mt-16 max-w-6xl border-t border-white/[0.06] pt-6 text-center text-xs text-ink-500">
          © 2026 Emiliano Santo Tomás
        </footer>
      </main>

      {/* Bottom nav móvil */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-white/[0.06] bg-ink-950/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        <ul className="grid grid-cols-5">
          {MOBILE_NAV.map((n) => {
            const Icon = n.icon;
            if (n.to === '#more')
              return (
                <li key={n.to}>
                  <button onClick={() => setMore(true)} className="flex w-full flex-col items-center gap-1 py-2.5 text-[10px] text-ink-400">
                    <Icon className="size-5" />{n.label}
                  </button>
                </li>
              );
            return (
              <li key={n.to}>
                <NavLink to={n.to} end={n.end} className={({ isActive }) => cx('flex flex-col items-center gap-1 py-2.5 text-[10px] transition', isActive ? 'text-ember-400' : 'text-ink-400')}>
                  <Icon className="size-5" />{n.label}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Hoja "Más" en móvil */}
      {more && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal>
          <button aria-label="Cerrar" className="absolute inset-0 bg-black/60 animate-fade" onClick={() => setMore(false)} />
          <div className="absolute inset-x-0 bottom-0 rounded-t-3xl border-t border-white/10 bg-ink-900 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] animate-rise">
            <div className="mb-4 flex items-center justify-between">
              <p className="font-display font-semibold">Navegación</p>
              <button onClick={() => setMore(false)} className="rounded-lg p-1.5 text-ink-400 hover:bg-white/5"><X className="size-5" /></button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {NAV.map((n) => {
                const Icon = n.icon;
                return (
                  <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => cx('flex flex-col items-center gap-2 rounded-xl border p-3 text-center text-xs transition', isActive ? 'border-ember-500/40 bg-ember-500/10 text-ink-100' : 'border-white/[0.07] text-ink-300')}>
                    <Icon className="size-5" />{n.label}
                  </NavLink>
                );
              })}
            </div>
            <div className="mt-4"><LevelBlock /></div>
          </div>
        </div>
      )}

      <CoachDrawer />
      <Toasts />
      <Welcome />
    </div>
  );
}
