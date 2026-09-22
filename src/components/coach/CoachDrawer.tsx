import { X } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useCoach } from '../../context/CoachContext';
import { ChatPanel, CoachAvatar } from './ChatPanel';

/** Coach flotante: disponible en toda la app (menos en su propia página). */
export function CoachDrawer() {
  const { open, setOpen } = useCoach();
  const { pathname } = useLocation();
  if (pathname === '/coach') return null;

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-[calc(6rem+env(safe-area-inset-bottom))] right-4 z-40 flex items-center gap-2 rounded-full border border-white/10 bg-ink-800/95 p-1.5 text-sm sm:pr-4 font-medium shadow-2xl backdrop-blur transition hover:border-ember-500/40 lg:bottom-6 lg:right-6"
        >
          <CoachAvatar />
          <span className="hidden sm:inline">Coach</span>
        </button>
      )}
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-end lg:inset-auto lg:bottom-6 lg:right-6" role="dialog" aria-label="Marketing Coach">
          <button aria-label="Cerrar" className="absolute inset-0 bg-black/50 animate-fade lg:hidden" onClick={() => setOpen(false)} />
          <div className="relative flex h-[82dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-ink-900 shadow-2xl animate-rise lg:h-[600px] lg:w-[400px] lg:rounded-2xl">
            <button onClick={() => setOpen(false)} className="absolute right-12 top-3 z-10 rounded-lg p-2 text-ink-500 hover:bg-white/5 hover:text-ink-200" aria-label="Cerrar coach"><X className="size-4" /></button>
            <ChatPanel className="h-full" compact />
          </div>
        </div>
      )}
    </>
  );
}
