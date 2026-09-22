import { Lock } from 'lucide-react';
import { useState } from 'react';
import { useProgress } from '../context/ProgressContext';
import { BADGES, LEVELS, MISSIONS } from '../data/progression';
import { LESSONS } from '../data/lessons';
import { Card, PageHeader, ProgressBar, SectionTitle } from '../components/ui/Primitives';
import { Button } from '../components/ui/Button';
import { cx, num } from '../utils/format';

export default function Achievements() {
  const { state, level, streak, resetAll } = useProgress();
  const [confirm, setConfirm] = useState(false);
  const unlocked = Object.keys(state.badges).length;
  const missionsDone = MISSIONS.filter((m) => state.missions[m.id]);

  return (
    <div>
      <PageHeader eyebrow="Progreso" title="Logros" description="Niveles, insignias y el historial de tus misiones." />

      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[['XP total', num(state.xp)], ['Nivel', `${level.current.level} · ${level.current.name}`], ['Racha actual', `${streak} ${streak === 1 ? 'día' : 'días'}`], ['Insignias', `${unlocked}/${BADGES.length}`]].map(([l, v]) => (
          <Card key={l} className="p-4"><p className="label">{l}</p><p className="num mt-1 text-lg font-semibold">{v}</p></Card>
        ))}
      </div>

      <section className="mb-8">
        <SectionTitle>Niveles</SectionTitle>
        <Card className="p-5">
          <div className="grid gap-3 sm:grid-cols-5">
            {LEVELS.map((l) => {
              const reached = state.xp >= l.minXp;
              const current = l.level === level.current.level;
              return (
                <div key={l.level} className={cx('rounded-xl border p-3', current ? 'border-ember-500/50 bg-ember-500/[0.07]' : reached ? 'border-white/10' : 'border-white/[0.05] opacity-50')}>
                  <p className="num text-xs text-ink-500">NIVEL {String(l.level).padStart(2, '0')}</p>
                  <p className="mt-1 font-display font-semibold">{l.name}</p>
                  <p className="num mt-1 text-xs text-ink-400">{num(l.minXp)} XP</p>
                </div>
              );
            })}
          </div>
          {level.next && <><ProgressBar value={level.progress} className="mt-5" /><p className="num mt-2 text-xs text-ink-400">Faltan {num(level.next.minXp - state.xp)} XP para {level.next.name}</p></>}
        </Card>
      </section>

      <section className="mb-8">
        <SectionTitle>Insignias</SectionTitle>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {BADGES.map((b) => {
            const at = state.badges[b.id];
            return (
              <Card key={b.id} className={cx('p-4 transition', !at && 'opacity-55')}>
                <div className={cx('num grid size-12 place-items-center rounded-xl border text-sm font-bold', at ? 'border-cheese-400/40 bg-gradient-to-br from-cheese-400/20 to-ember-500/10 text-cheese-400' : 'border-white/10 text-ink-600')}>
                  {at ? b.glyph : <Lock className="size-4" />}
                </div>
                <p className="mt-3 text-sm font-semibold">{b.name}</p>
                <p className="mt-0.5 text-xs text-ink-400">{b.description}</p>
                {at && <p className="num mt-2 text-[11px] text-ink-500">{new Date(at).toLocaleDateString('es-CL')}</p>}
              </Card>
            );
          })}
        </div>
      </section>

      <section className="mb-8">
        <SectionTitle>Historial de misiones</SectionTitle>
        <Card className="overflow-hidden">
          {missionsDone.length === 0 ? (
            <p className="p-5 text-sm text-ink-500">Todavía no completaste misiones.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] text-sm">
                <thead><tr className="text-left font-mono text-[11px] uppercase tracking-wider text-ink-500">{['Misión', 'Mejor puntaje', 'XP', 'Intentos', 'Última vez'].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
                <tbody>
                  {missionsDone.map((m) => {
                    const r = state.missions[m.id]!;
                    return (
                      <tr key={m.id} className="border-t border-white/[0.05]">
                        <td className="px-4 py-3"><span className="num mr-2 text-ink-500">{m.number}</span>{m.title}</td>
                        <td className={cx('num px-4 py-3 font-semibold', r.score >= 80 ? 'text-basil-400' : r.score >= 55 ? 'text-cheese-400' : 'text-ember-400')}>{r.score}</td>
                        <td className="num px-4 py-3">{r.xpEarned}/{m.maxXp}</td>
                        <td className="num px-4 py-3">{r.attempts}</td>
                        <td className="num px-4 py-3 text-ink-400">{new Date(r.completedAt).toLocaleDateString('es-CL')}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
        <p className="mt-3 text-xs text-ink-500">Lecciones completadas: {Object.keys(state.lessons).length}/{LESSONS.length} · Experimentos corridos: {state.experimentsRun}</p>
      </section>

      <Card className="p-5">
        <p className="font-semibold">Reiniciar progreso</p>
        <p className="mt-1 text-sm text-ink-400">Borra XP, misiones, lecciones, insignias y negocios guardados en este navegador.</p>
        <div className="mt-4 flex gap-2">
          {!confirm ? <Button variant="secondary" onClick={() => setConfirm(true)}>Reiniciar</Button> : (
            <>
              <Button variant="secondary" onClick={() => setConfirm(false)}>Cancelar</Button>
              <Button className="!bg-danger-400" onClick={() => { resetAll(); setConfirm(false); }}>Sí, borrar todo</Button>
            </>
          )}
        </div>
      </Card>
    </div>
  );
}
