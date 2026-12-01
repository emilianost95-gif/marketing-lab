import { NAMFRI, NAMFRI_PROFILE } from '../../data/business';
import { clp, num, pct } from '../../utils/format';
import { BurgerGlyph } from '../layout/Brand';

/** Ficha compacta de Ñamfri Burgers para consultar durante las misiones. */
export function BusinessBrief() {
  const k = NAMFRI_PROFILE.kpis;
  return (
    <aside className="card h-fit overflow-hidden p-5 lg:sticky lg:top-6">
      <BurgerGlyph className="pointer-events-none absolute -right-10 -top-10 size-36 opacity-30" active={2} />
      <p className="label">Ficha del caso</p>
      <p className="mt-1 font-display text-lg font-semibold">{NAMFRI.name}</p>
      <p className="mt-1 text-xs text-ink-400">{NAMFRI_PROFILE.tagline}</p>
      <dl className="mt-4 space-y-2.5 text-sm">
        {[
          ['Modelo', NAMFRI_PROFILE.model],
          ['Horario', NAMFRI_PROFILE.hours],
          ['Ticket promedio', clp(NAMFRI.avgTicket)],
          ['Pedidos / mes', num(k.monthlyOrders)],
          ['Pedidos directos', pct(k.directShare, 0)],
          ['Recompra', pct(k.repeatRate, 0)],
          ['Presupuesto mkt', `${clp(NAMFRI.budget)}/mes`],
          ['Instagram', `${num(k.igFollowers)} seguidores`],
          ['Google', `${String(k.googleRating).replace('.', ',')} ★ (${k.googleReviews})`],
        ].map(([a, b]) => (
          <div key={a} className="flex justify-between gap-3 border-b border-white/[0.04] pb-2">
            <dt className="text-ink-500">{a}</dt>
            <dd className="text-right text-ink-200">{b}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 rounded-lg border border-ember-500/20 bg-ember-500/[0.06] p-3">
        <p className="label text-ember-300">Problema</p>
        <p className="mt-1 text-xs leading-relaxed text-ink-300">{NAMFRI_PROFILE.problem}</p>
      </div>
    </aside>
  );
}
