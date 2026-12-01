import { ArrowRight, BarChart3, BookOpen, Bot, FlaskConical, Flame, Sandwich, Target, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useProgress } from '../context/ProgressContext';
import { useCoach } from '../context/CoachContext';
import { BADGES, LEVELS, MISSIONS } from '../data/progression';
import { NAMFRI, NAMFRI_PROFILE } from '../data/business';
import { LESSONS } from '../data/lessons';
import { Card, Pill, ProgressBar, SectionTitle } from '../components/ui/Primitives';
import { ButtonLink } from '../components/ui/Button';
import { BurgerGlyph } from '../components/layout/Brand';
import { useCountUp } from '../hooks/useCountUp';
import { clp, cx, num, pct } from '../utils/format';

const TILES = [
  { to: '/aprender', label: 'Aprender', desc: '16 conceptos con ejercicio', icon: BookOpen },
  { to: '/experimentos', label: 'Experimentos', desc: 'Simuladores libres', icon: FlaskConical },
  { to: '/namfri', label: 'Ñamfri Burgers', desc: 'Ficha del negocio', icon: Sandwich },
  { to: '/analytics', label: 'Analytics', desc: '90 días de datos', icon: BarChart3 },
  { to: '/misiones', label: 'Misiones', desc: '10 casos prácticos', icon: Target },
  { to: '/logros', label: 'Logros', desc: 'Insignias y niveles', icon: Trophy },
];

export default function Dashboard() {
  const { state, level, streak, completionPct, business } = useProgress();
  const { setOpen } = useCoach();
  const xp = useCountUp(state.xp);
  const nextMission = MISSIONS.find((m) => !state.missions[m.id]) ?? MISSIONS[MISSIONS.length - 1];
  const missionsDone = MISSIONS.filter((m) => state.missions[m.id]).length;
  const lessonsDone = Object.keys(state.lessons).length;
  const recentBadges = Object.entries(state.badges).sort((a, b) => b[1].localeCompare(a[1])).slice(0, 4);
  const avgScore = missionsDone ? Object.values(state.missions).reduce((a, m) => a + (m?.score ?? 0), 0) / missionsDone : 0;

  return (
    <div className="space-y-8">
      <div className="animate-rise">
        <p className="label text-ember-400">Marketing Lab</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          {state.xp === 0 ? 'Tu primer día a cargo del marketing de Ñamfri Burgers.' : 'Seguí donde lo dejaste.'}
        </h1>
        <p className="mt-2 max-w-2xl text-ink-300">
          Aprendé marketing tomando decisiones reales y viendo sus consecuencias en números. {business.id !== NAMFRI.id && <>Negocio activo en el laboratorio: <strong className="text-ink-100">{business.name}</strong>.</>}
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        {/* Nivel */}
        <Card className="overflow-hidden p-5 sm:p-6 lg:col-span-3">
          <div aria-hidden className="pointer-events-none absolute -right-10 -top-24 size-72 rounded-full bg-ember-500/10 blur-3xl" />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="label">Nivel {String(level.current.level).padStart(2, '0')}</p>
              <p className="mt-1 font-display text-3xl font-semibold uppercase tracking-tight sm:text-4xl">{level.current.name}</p>
            </div>
            {streak > 0 && <Pill tone="cheese"><Flame className="size-3" /> Racha {streak} {streak === 1 ? 'día' : 'días'}</Pill>}
          </div>
          <div className="relative mt-6">
            <div className="flex items-end justify-between">
              <p className="num text-sm text-ink-300">XP <span className="text-2xl font-semibold text-ink-100">{num(xp)}</span></p>
              <p className="num text-sm text-ink-400">{Math.round(level.progress * 100)}%{level.next && <> → {level.next.name}</>}</p>
            </div>
            <ProgressBar value={level.progress} className="mt-2 h-2.5" />
            <div className="mt-3 flex justify-between">
              {LEVELS.map((l) => (
                <span key={l.level} className={cx('font-mono text-[10px]', l.level <= level.current.level ? 'text-ember-400' : 'text-ink-600')}>L{l.level}</span>
              ))}
            </div>
          </div>
          <div className="relative mt-6 grid grid-cols-3 gap-3 border-t border-white/[0.06] pt-5">
            <MiniStat label="Misiones" value={`${missionsDone}/10`} />
            <MiniStat label="Lecciones" value={`${lessonsDone}/${LESSONS.length}`} />
            <MiniStat label="Progreso" value={pct(completionPct, 0)} />
          </div>
        </Card>

        {/* Próxima misión */}
        <Card className="flex flex-col p-5 sm:p-6 lg:col-span-2">
          <p className="label">Próxima misión</p>
          <div className="mt-3 flex items-center gap-3">
            <span className="num grid size-12 place-items-center rounded-xl border border-ember-500/30 bg-ember-500/10 text-lg font-semibold text-ember-300">{nextMission.number}</span>
            <div>
              <p className="font-display text-xl font-semibold">{nextMission.title}</p>
              <p className="text-sm text-ink-400">{nextMission.subtitle}</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-1.5">{nextMission.concepts.map((c) => <Pill key={c}>{c}</Pill>)}</div>
          <p className="mt-4 text-sm text-ink-400">Hasta <span className="num text-ink-200">{nextMission.maxXp} XP</span> · {nextMission.minutes} min</p>
          <div className="mt-auto flex gap-2 pt-5">
            <ButtonLink to={`/misiones/${nextMission.id}`} className="flex-1">{state.missions[nextMission.id] ? 'Repetir' : 'Empezar'} <ArrowRight className="size-4" /></ButtonLink>
            <ButtonLink to={`/aprender/${nextMission.lessonIds[0]}`} variant="secondary">Lección</ButtonLink>
          </div>
        </Card>
      </div>

      {/* Accesos */}
      <section>
        <SectionTitle>Laboratorio</SectionTitle>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {TILES.map((t) => {
            const Icon = t.icon;
            return (
              <Link key={t.to} to={t.to} className="card card-hover group p-4">
                <Icon className="size-5 text-ink-400 transition group-hover:text-ember-400" />
                <p className="mt-4 text-sm font-semibold">{t.label}</p>
                <p className="mt-0.5 text-xs text-ink-500">{t.desc}</p>
              </Link>
            );
          })}
        </div>
        <button onClick={() => setOpen(true)} className="card card-hover mt-3 flex w-full items-center gap-4 p-4 text-left">
          <span className="grid size-10 place-items-center rounded-xl bg-ember-500/15 text-ember-400"><Bot className="size-5" /></span>
          <span className="flex-1">
            <span className="block text-sm font-semibold">Marketing Coach</span>
            <span className="block text-xs text-ink-400">No te da respuestas: te hace las preguntas correctas.</span>
          </span>
          <ArrowRight className="size-4 text-ink-500" />
        </button>
      </section>

      <div className="grid gap-4 lg:grid-cols-5">
        {/* Ñamfri snapshot */}
        <Card className="overflow-hidden p-5 lg:col-span-3">
          <BurgerGlyph className="pointer-events-none absolute -right-12 -top-12 size-48 opacity-40" active={Math.max(1, missionsDone)} layers={10} />
          <div className="relative">
            <p className="label">Caso activo</p>
            <p className="mt-1 font-display text-xl font-semibold">Ñamfri Burgers</p>
            <p className="mt-1 max-w-md text-sm text-ink-400">{NAMFRI_PROFILE.problem}</p>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <MiniStat label="Pedidos/mes" value={num(NAMFRI_PROFILE.kpis.monthlyOrders)} />
              <MiniStat label="Ventas/mes" value={clp(NAMFRI_PROFILE.kpis.monthlySales)} />
              <MiniStat label="Recompra" value={pct(NAMFRI_PROFILE.kpis.repeatRate, 0)} />
              <MiniStat label="Resp. WhatsApp" value={`${NAMFRI_PROFILE.kpis.whatsappResponseMin} min`} warn />
            </div>
            <Link to="/namfri" className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-ember-400 hover:text-ember-300">Ver ficha completa <ArrowRight className="size-4" /></Link>
          </div>
        </Card>

        {/* Mapa de misiones */}
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <p className="label">Campaña de misiones</p>
            {missionsDone > 0 && <span className="num text-xs text-ink-400">prom. {Math.round(avgScore)} pts</span>}
          </div>
          <div className="mt-4 grid grid-cols-5 gap-2">
            {MISSIONS.map((m) => {
              const r = state.missions[m.id];
              return (
                <Link key={m.id} to={`/misiones/${m.id}`} title={m.title}
                  className={cx('num grid aspect-square place-items-center rounded-lg border text-sm font-semibold transition hover:-translate-y-0.5',
                    r ? r.score >= 80 ? 'border-basil-500/40 bg-basil-500/10 text-basil-400' : 'border-cheese-400/30 bg-cheese-400/10 text-cheese-400'
                      : m.id === nextMission.id ? 'border-ember-500/50 bg-ember-500/10 text-ember-300' : 'border-white/[0.07] text-ink-500')}>
                  {m.number}
                </Link>
              );
            })}
          </div>
          <div className="mt-5 border-t border-white/[0.06] pt-4">
            <p className="label mb-2">Últimas insignias</p>
            {recentBadges.length === 0 ? (
              <p className="text-sm text-ink-500">Todavía ninguna. Completá la Misión 01 para ganar la primera.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {recentBadges.map(([id]) => {
                  const b = BADGES.find((x) => x.id === id);
                  return b ? <Pill key={id} tone="cheese">{b.name}</Pill> : null;
                })}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

function MiniStat({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <div>
      <p className="label">{label}</p>
      <p className={cx('num mt-1 text-lg font-semibold', warn ? 'text-ember-400' : 'text-ink-100')}>{value}</p>
    </div>
  );
}
