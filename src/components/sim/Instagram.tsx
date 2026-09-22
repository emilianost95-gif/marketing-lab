import { Bookmark, Heart, MessageCircle, MousePointerClick, Send, ShoppingBag, Eye, Users } from 'lucide-react';
import { IG_OPTIONS, type IgChoices, type IgField, type IgResult } from '../../services/simulation/instagram';
import { OptionCard } from '../mission/OptionCard';
import { ChoiceRationale } from '../mission/DecisionFeedback';
import { Card, Pill } from '../ui/Primitives';
import { useCountUp } from '../../hooks/useCountUp';
import { clp, compact, cx, pct } from '../../utils/format';

export const IG_FIELDS = Object.keys(IG_OPTIONS) as IgField[];

export function IgBuilder({ choices, onChange }: { choices: IgChoices; onChange: (c: IgChoices) => void }) {
  return (
    <div className="space-y-4">
      {IG_FIELDS.map((f, i) => (
        <Card key={f} className="p-4 sm:p-5">
          <div className="mb-3 flex items-baseline justify-between gap-2">
            <p className="font-semibold"><span className="num mr-2 text-ink-500">{String(i + 1).padStart(2, '0')}</span>{IG_OPTIONS[f].title}</p>
            <p className="text-xs text-ink-500">{IG_OPTIONS[f].hint}</p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {IG_OPTIONS[f].options.map((o) => (
              <OptionCard key={o.id} compact selected={choices[f] === o.id} onClick={() => onChange({ ...choices, [f]: o.id })} title={o.label} detail={o.detail} />
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}

function Metric({ icon: Icon, label, value, format = compact, accent }: { icon: typeof Eye; label: string; value: number; format?: (n: number) => string; accent?: boolean }) {
  const v = useCountUp(value, 1200);
  return (
    <div className={cx('rounded-xl border p-3', accent ? 'border-ember-500/30 bg-ember-500/[0.06]' : 'border-white/[0.07] bg-white/[0.02]')}>
      <p className="flex items-center gap-1.5 text-xs text-ink-400"><Icon className="size-3.5" />{label}</p>
      <p className={cx('num mt-1 text-xl font-semibold', accent && 'text-ember-300')}>{format(v)}</p>
    </div>
  );
}

export function IgResults({ result, choices }: { result: IgResult; choices: IgChoices }) {
  return (
    <div className="space-y-4">
      <Card className="p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <p className="label">Resultados simulados · 48 h</p>
          <Pill tone={result.engagementRate > 0.06 ? 'basil' : 'neutral'}>Engagement {pct(result.engagementRate)}</Pill>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Metric icon={Users} label="Alcance" value={result.reach} />
          <Metric icon={Eye} label="Impresiones" value={result.impressions} />
          <Metric icon={Heart} label="Likes" value={result.likes} />
          <Metric icon={MessageCircle} label="Comentarios" value={result.comments} />
          <Metric icon={Bookmark} label="Guardados" value={result.saves} />
          <Metric icon={Send} label="Compartidos" value={result.shares} />
          <Metric icon={MousePointerClick} label="Clics al link" value={result.clicks} />
          <Metric icon={ShoppingBag} label="Pedidos" value={result.orders} accent />
        </div>
        <p className="mt-4 text-sm text-ink-300">
          Ingresos atribuidos: <span className="num font-semibold text-ink-100">{clp(result.revenue)}</span>. {result.orders === 0 ? 'Mucha gente pudo haberlo visto, pero nadie compró: revisá qué decisión cortó el camino a la compra.' : `Cada ${Math.max(1, Math.round(result.reach / Math.max(1, result.orders)))} personas alcanzadas generaron un pedido.`}
        </p>
      </Card>

      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <p className="label mb-2 text-basil-400">Decisión que más ayudó a vender</p>
          <p className="mb-2 text-sm font-medium">{IG_OPTIONS[result.best.field].title}: {result.best.option.label}</p>
          <ChoiceRationale {...result.best.option} />
        </div>
        <div>
          <p className="label mb-2 text-ember-400">Decisión que más frenó la venta</p>
          <p className="mb-2 text-sm font-medium">{IG_OPTIONS[result.worst.field].title}: {result.worst.option.label}</p>
          <ChoiceRationale {...result.worst.option} />
        </div>
      </div>

      <Card className="p-5">
        <p className="label mb-3">Todas tus decisiones</p>
        <div className="space-y-3">
          {IG_FIELDS.map((f) => {
            const o = IG_OPTIONS[f].options.find((x) => x.id === choices[f]);
            if (!o) return null;
            return (
              <div key={f} className="border-b border-white/[0.05] pb-3 last:border-0 last:pb-0">
                <p className="text-sm"><span className="text-ink-500">{IG_OPTIONS[f].title}:</span> <span className="text-ink-100">{o.label}</span></p>
                <p className="mt-1 text-xs leading-relaxed text-ink-400">Funciona si {o.worksIf}. Riesgo: {o.risk}.</p>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
