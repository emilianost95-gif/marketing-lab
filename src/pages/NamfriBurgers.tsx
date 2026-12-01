import { AlertTriangle, CheckCircle2, Clock, MapPin, MessageCircle, Star } from 'lucide-react';
import { NAMFRI, NAMFRI_PROFILE, PERSONAS } from '../data/business';
import { Card, PageHeader, Pill, SectionTitle } from '../components/ui/Primitives';
import { BurgerGlyph } from '../components/layout/Brand';
import { ButtonLink } from '../components/ui/Button';
import { clp, num, pct } from '../utils/format';

export default function NamfriBurgers() {
  const k = NAMFRI_PROFILE.kpis;
  const menuMax = Math.max(...NAMFRI_PROFILE.menu.map((m) => m.share));
  return (
    <div>
      <PageHeader eyebrow="Caso de estudio" title="Ñamfri Burgers" description="Todo lo que necesitás saber para tomar decisiones. Los datos son ficticios pero cierran entre sí: pedidos × ticket = ventas." />

      <Card className="mb-6 overflow-hidden p-6 sm:p-8">
        <BurgerGlyph className="pointer-events-none absolute -right-16 top-1/2 size-80 -translate-y-1/2 opacity-25 sm:opacity-60" active={3} />
        <div className="relative max-w-xl">
          <div className="flex flex-wrap gap-2">
            <Pill tone="ember">Hamburguesería urbana</Pill><Pill>Delivery + retiro</Pill><Pill>Desde {NAMFRI_PROFILE.founded}</Pill>
          </div>
          <h2 className="mt-4 font-display text-3xl font-semibold leading-tight sm:text-4xl">{NAMFRI_PROFILE.tagline}</h2>
          <p className="mt-3 text-ink-300">{NAMFRI.product}.</p>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-400">
            <span className="flex items-center gap-1.5"><MapPin className="size-4" />{NAMFRI_PROFILE.city}</span>
            <span className="flex items-center gap-1.5"><Clock className="size-4" />{NAMFRI_PROFILE.hours}</span>
            <span className="flex items-center gap-1.5"><MessageCircle className="size-4" />{NAMFRI_PROFILE.channels.contact}</span>
            <span className="flex items-center gap-1.5"><Star className="size-4" />{String(k.googleRating).replace('.', ',')} en Google ({k.googleReviews})</span>
          </div>
        </div>
      </Card>

      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          ['Ventas / mes', clp(k.monthlySales)], ['Pedidos / mes', num(k.monthlyOrders)], ['Ticket promedio', clp(NAMFRI.avgTicket)], ['Margen bruto', pct(NAMFRI.grossMargin, 0)],
          ['Pedidos directos', pct(k.directShare, 0)], ['Recompra', pct(k.repeatRate, 0)], ['Presupuesto mkt', clp(NAMFRI.budget)], ['Alcance IG / mes', num(k.igMonthlyReach)],
        ].map(([l, v]) => (
          <Card key={l} className="p-4"><p className="label">{l}</p><p className="num mt-1 text-xl font-semibold">{v}</p></Card>
        ))}
      </div>

      <div className="mb-6 rounded-2xl border border-ember-500/25 bg-ember-500/[0.06] p-5">
        <p className="label text-ember-300">El problema</p>
        <p className="mt-2 text-lg font-medium">{NAMFRI_PROFILE.problem}</p>
        <p className="mt-2 text-sm text-ink-300">Objetivo: <strong className="text-ink-100">{NAMFRI_PROFILE.objective}</strong>.</p>
      </div>

      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <SectionTitle>Fortalezas</SectionTitle>
          <ul className="space-y-2.5">{NAMFRI_PROFILE.strengths.map((s) => <li key={s} className="flex gap-2.5 text-sm text-ink-300"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-basil-400" />{s}</li>)}</ul>
        </Card>
        <Card className="p-5">
          <SectionTitle>Debilidades</SectionTitle>
          <ul className="space-y-2.5">{NAMFRI_PROFILE.weaknesses.map((s) => <li key={s} className="flex gap-2.5 text-sm text-ink-300"><AlertTriangle className="mt-0.5 size-4 shrink-0 text-ember-400" />{s}</li>)}</ul>
        </Card>
      </div>

      <div className="mb-6 grid gap-4 lg:grid-cols-5">
        <Card className="p-5 lg:col-span-3">
          <SectionTitle>Carta y mix de ventas</SectionTitle>
          <div className="space-y-3">
            {NAMFRI_PROFILE.menu.map((m) => (
              <div key={m.name}>
                <div className="flex justify-between text-sm"><span className="text-ink-200">{m.name}</span><span className="num text-ink-400">{clp(m.price)} · {pct(m.share, 0)}</span></div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.05]"><div className="h-full rounded-full bg-gradient-to-r from-cheese-400/70 to-ember-500/80" style={{ width: `${(m.share / menuMax) * 100}%` }} /></div>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-5 lg:col-span-2">
          <SectionTitle>Canales</SectionTitle>
          <dl className="space-y-3 text-sm">
            <div><dt className="label">Venta</dt><dd className="mt-1 flex flex-wrap gap-1.5">{NAMFRI_PROFILE.channels.sales.map((c) => <Pill key={c}>{c}</Pill>)}</dd></div>
            <div><dt className="label">Redes</dt><dd className="mt-1 text-ink-300">{NAMFRI.socials}</dd></div>
            <div><dt className="label">Competencia</dt><dd className="mt-1 text-ink-300">{NAMFRI.competitors}</dd></div>
            <div><dt className="label">Respuesta WhatsApp</dt><dd className="num mt-1 text-ember-400">{k.whatsappResponseMin} min promedio</dd></div>
          </dl>
        </Card>
      </div>

      <SectionTitle aside={<ButtonLink to="/misiones/m02" variant="ghost">Misión 02 →</ButtonLink>}>Clientes</SectionTitle>
      <div className="grid gap-3 md:grid-cols-3">
        {PERSONAS.map((p) => (
          <Card key={p.id} className="p-4">
            <div className="flex items-center gap-3">
              <span className="num grid size-10 place-items-center rounded-full bg-white/[0.06] text-xs font-semibold">{p.initials}</span>
              <div><p className="font-semibold">{p.name}, {p.age}</p><p className="text-xs text-ink-500">{p.role}</p></div>
            </div>
            <p className="mt-3 text-sm text-ink-400">{p.motivation}</p>
            <p className="num mt-2 text-xs text-ink-500">Ticket {clp(p.ticket)} · {pct(p.size, 0)} de la base</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
