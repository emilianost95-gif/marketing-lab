import { useState } from 'react';
import { ArrowRight, Building2, Pencil, Plus, Trash2 } from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import type { Business } from '../types';
import { Card, EmptyState, Field, PageHeader, Pill } from '../components/ui/Primitives';
import { Button } from '../components/ui/Button';
import { useNavigate } from 'react-router-dom';
import { clp, cx, dec, pct } from '../utils/format';
import { LUCA_PIZZA } from '../data/business';

const blank = (): Business => ({
  id: `biz-${Date.now().toString(36)}`, name: '', industry: '', product: '', avgTicket: 15_000,
  audience: '', competitors: '', socials: '', budget: 150_000, grossMargin: 0.4, isCustom: true,
});

export default function MyBusiness() {
  const { state, business, setActiveBusiness, saveBusiness, deleteBusiness } = useProgress();
  const [editing, setEditing] = useState<Business | null>(null);
  const list = state.customBusinesses;

  const save = () => {
    if (!editing) return;
    saveBusiness({ ...editing, name: editing.name.trim() });
    setEditing(null);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Modo empresa real"
        title="Mi negocio"
        description="Cargá tu propio negocio y usá las mismas herramientas que practicaste con Luca Pizza: simulador de Instagram, Meta Ads, A/B tests y planificador de campañas."
        actions={!editing && <Button onClick={() => setEditing(blank())}><Plus className="size-4" /> Nuevo negocio</Button>}
      />

      {editing && (
        <Card className="mb-6 p-5 sm:p-6 animate-rise">
          <p className="font-display text-xl font-semibold">{list.some((b) => b.id === editing.id) ? 'Editar negocio' : 'Nuevo negocio'}</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Nombre"><input className="input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} placeholder="Ej: Café Raíz" /></Field>
            <Field label="Rubro"><input className="input" value={editing.industry} onChange={(e) => setEditing({ ...editing, industry: e.target.value })} placeholder="Ej: cafetería de especialidad" /></Field>
            <Field label="Producto principal"><input className="input" value={editing.product} onChange={(e) => setEditing({ ...editing, product: e.target.value })} placeholder="Ej: café de especialidad y pastelería" /></Field>
            <Field label="Precio / ticket promedio (CLP)"><input className="input num" inputMode="numeric" value={editing.avgTicket} onChange={(e) => setEditing({ ...editing, avgTicket: Number(e.target.value.replace(/\D/g, '')) || 0 })} /></Field>
            <Field label="Público"><input className="input" value={editing.audience} onChange={(e) => setEditing({ ...editing, audience: e.target.value })} placeholder="Ej: oficinistas y estudiantes del centro" /></Field>
            <Field label="Competidores"><input className="input" value={editing.competitors} onChange={(e) => setEditing({ ...editing, competitors: e.target.value })} placeholder="Ej: cadenas de café, panaderías" /></Field>
            <Field label="Redes sociales" hint="Incluí seguidores si los sabés"><input className="input" value={editing.socials} onChange={(e) => setEditing({ ...editing, socials: e.target.value })} placeholder="Ej: Instagram 3.200 seguidores" /></Field>
            <Field label="Presupuesto mensual de marketing (CLP)"><input className="input num" inputMode="numeric" value={editing.budget} onChange={(e) => setEditing({ ...editing, budget: Number(e.target.value.replace(/\D/g, '')) || 0 })} /></Field>
            <Field label={`Margen bruto aproximado: ${pct(editing.grossMargin, 0)}`} hint="Precio − costo del producto">
              <input type="range" min={0.1} max={0.9} step={0.05} value={editing.grossMargin} onChange={(e) => setEditing({ ...editing, grossMargin: Number(e.target.value) })} className="w-full accent-[var(--color-ember-500)]" />
            </Field>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setEditing(null)}>Cancelar</Button>
            <Button disabled={editing.name.trim().length < 2 || editing.avgTicket <= 0 || editing.budget < 20_000} onClick={save}>Guardar y activar</Button>
          </div>
          {editing.budget > 0 && editing.budget < 20_000 && <p className="mt-2 text-right text-xs text-ember-400">El presupuesto mínimo para simular es CLP 20.000.</p>}
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <BizCard b={LUCA_PIZZA} active={business.id === LUCA_PIZZA.id} onActivate={() => setActiveBusiness(LUCA_PIZZA.id)} />
        {list.map((b) => (
          <BizCard key={b.id} b={b} active={business.id === b.id} onActivate={() => setActiveBusiness(b.id)} onEdit={() => setEditing(b)} onDelete={() => deleteBusiness(b.id)} />
        ))}
      </div>

      {list.length === 0 && !editing && (
        <div className="mt-6"><EmptyState title="Todavía no cargaste tu negocio" body="Con tu propio ticket, margen y presupuesto, los simuladores te muestran números que se parecen a los tuyos." action={<Button onClick={() => setEditing(blank())}><Plus className="size-4" /> Crear mi negocio</Button>} /></div>
      )}
    </div>
  );
}

function BizCard({ b, active, onActivate, onEdit, onDelete }: { b: Business; active: boolean; onActivate: () => void; onEdit?: () => void; onDelete?: () => void }) {
  const navigate = useNavigate();
  const breakEven = 1 / b.grossMargin;
  const maxCpa = b.avgTicket * b.grossMargin;
  return (
    <Card className={cx('p-5', active && 'border-ember-500/40')}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-white/[0.05] text-ink-300"><Building2 className="size-5" /></span>
          <div>
            <p className="font-display text-lg font-semibold">{b.name}</p>
            <p className="text-xs text-ink-500">{b.industry || 'Sin rubro'}</p>
          </div>
        </div>
        {active ? <Pill tone="ember">Activo</Pill> : <Button variant="ghost" className="!px-2.5 !py-1.5 text-xs" onClick={onActivate}>Activar</Button>}
      </div>
      <p className="mt-3 text-sm text-ink-400">{b.product}</p>

      <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-white/[0.02] p-3">
        <div><p className="label">Ticket</p><p className="num mt-0.5 text-sm">{clp(b.avgTicket)}</p></div>
        <div><p className="label">Presupuesto</p><p className="num mt-0.5 text-sm">{clp(b.budget)}</p></div>
        <div><p className="label">Margen</p><p className="num mt-0.5 text-sm">{pct(b.grossMargin, 0)}</p></div>
      </div>
      <div className="mt-3 space-y-1 text-xs text-ink-400">
        <p>ROAS de equilibrio: <span className="num text-ink-200">{dec(breakEven, 1)}x</span> — por debajo, cada venta por anuncios pierde plata.</p>
        <p>CPA máximo (primera compra): <span className="num text-ink-200">{clp(maxCpa)}</span> por pedido.</p>
        <p>Inversión diaria de referencia: <span className="num text-ink-200">{clp(b.budget / 30)}</span>.</p>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button variant="secondary" className="!py-2 text-xs" onClick={() => { onActivate(); navigate('/experimentos'); }}>{active ? 'Abrir laboratorio' : 'Probar en el laboratorio'} <ArrowRight className="size-3.5" /></Button>
        {onEdit && <Button variant="ghost" className="!py-2 text-xs" onClick={onEdit}><Pencil className="size-3.5" /> Editar</Button>}
        {onDelete && <Button variant="ghost" className="!py-2 text-xs hover:!text-danger-400" onClick={onDelete}><Trash2 className="size-3.5" /> Borrar</Button>}
      </div>
    </Card>
  );
}
