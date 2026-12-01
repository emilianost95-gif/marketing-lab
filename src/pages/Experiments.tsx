import { useState } from 'react';
import { FlaskConical, History, Megaphone, Rocket, SplitSquareHorizontal, Instagram } from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { Card, PageHeader, Pill, Segmented, EmptyState } from '../components/ui/Primitives';
import { Button } from '../components/ui/Button';
import { IgBuilder, IgResults, IG_FIELDS } from '../components/sim/Instagram';
import { AdsBuilder, AdsResults } from '../components/sim/Ads';
import { CampaignBuilder, CampaignReport, campaignReady } from '../components/sim/Campaign';
import { AbResultCard } from '../components/sim/Ab';
import { OptionCard } from '../components/mission/OptionCard';
import { simulateInstagram, type IgChoices, type IgResult } from '../services/simulation/instagram';
import { simulateAds, type AdConfig, type AdResult } from '../services/simulation/ads';
import { simulateCampaign, type CampaignConfig, type CampaignResult } from '../services/simulation/campaign';
import { AB_AUDIENCES, AB_BUDGETS, AB_DESIGNS, AB_METRICS, simulateAb, type AbResult } from '../services/simulation/ab';
import type { Business } from '../types';
import { clp, dec } from '../utils/format';

type Tool = 'ig' | 'ads' | 'ab' | 'campaign';
interface Run { tool: Tool; label: string; metric: string; at: number }

/** Seguidores estimados: toma el primer número de "redes sociales" o usa un valor base. */
function followersOf(b: Business) {
  const m = b.socials.replace(/\./g, '').match(/\d{3,}/);
  return m ? Number(m[0]) : 2_000;
}

export default function Experiments() {
  const { business, businesses, setActiveBusiness, recordExperiment } = useProgress();
  const [tool, setTool] = useState<Tool>('ig');
  const [runs, setRuns] = useState<Run[]>([]);
  const [attempt, setAttempt] = useState(0);

  const [ig, setIg] = useState<IgChoices>({});
  const [igRes, setIgRes] = useState<IgResult | null>(null);
  const adsBudget = Math.max(20_000, Math.round(business.budget / 3 / 10_000) * 10_000);
  const [ads, setAds] = useState<AdConfig>({ objective: '', creative: '', placement: '', destination: '', allocation: {} });
  const [adsRes, setAdsRes] = useState<AdResult | null>(null);
  const [ab, setAb] = useState({ design: 'headline', metric: 'orders', audience: 'families', budget: 'b100' });
  const [abRes, setAbRes] = useState<AbResult | null>(null);
  const [camp, setCamp] = useState<CampaignConfig>({ choices: {}, tactics: [], budget: Math.min(200_000, business.budget), hook: '', cta: '' });
  const [campRes, setCampRes] = useState<CampaignResult | null>(null);

  const log = (r: Omit<Run, 'at'>, roas?: number) => {
    setRuns((p) => [{ ...r, at: Date.now() }, ...p].slice(0, 8));
    setAttempt((a) => a + 1);
    recordExperiment({ roas });
  };

  const allocated = Object.values(ads.allocation).reduce((a, b) => a + b, 0);

  return (
    <div>
      <PageHeader
        eyebrow="Laboratorio"
        title="Experimentos"
        description="Simuladores libres, sin puntaje: probá combinaciones, compará resultados y aprendé qué mueve cada métrica. Funcionan con Ñamfri Burgers o con tu propio negocio."
        actions={businesses.length > 1 && (
          <select className="input w-auto" value={business.id} onChange={(e) => setActiveBusiness(e.target.value)} aria-label="Negocio activo">
            {businesses.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        )}
      />

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Segmented<Tool> value={tool} onChange={setTool} options={[{ value: 'ig', label: 'Instagram' }, { value: 'ads', label: 'Meta Ads' }, { value: 'ab', label: 'A/B test' }, { value: 'campaign', label: 'Campaña' }]} />
        <Pill>Negocio: {business.name}</Pill>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_300px]">
        <div className="min-w-0 space-y-5">
          {tool === 'ig' && (
            <>
              <IgBuilder choices={ig} onChange={setIg} />
              <RunBar disabled={!IG_FIELDS.every((f) => ig[f])} icon={<Instagram className="size-4" />} label="Publicar" onRun={() => {
                const r = simulateInstagram(ig, business, followersOf(business), attempt);
                setIgRes(r);
                log({ tool: 'ig', label: 'Post Instagram', metric: `${r.orders} pedidos · ${r.reach} alcance` });
              }} />
              {igRes && <IgResults result={igRes} choices={ig} />}
            </>
          )}

          {tool === 'ads' && (
            <>
              <AdsBuilder cfg={ads} onChange={setAds} budget={adsBudget} />
              <RunBar disabled={!(ads.objective && ads.creative && ads.placement && ads.destination && allocated === adsBudget)} icon={<Megaphone className="size-4" />} label="Lanzar" onRun={() => {
                const r = simulateAds(ads, business, attempt);
                setAdsRes(r);
                log({ tool: 'ads', label: 'Meta Ads', metric: `ROAS ${dec(r.total.roas, 2)} · CPA ${clp(r.total.cpa)}` }, r.total.roas);
              }} />
              {adsRes && <AdsResults result={adsRes} />}
            </>
          )}

          {tool === 'ab' && (
            <>
              {([['design', 'Diseño', AB_DESIGNS], ['metric', 'Métrica', AB_METRICS], ['audience', 'Público', AB_AUDIENCES], ['budget', 'Presupuesto', AB_BUDGETS]] as const).map(([key, title, list]) => (
                <Card key={key} className="p-4 sm:p-5">
                  <p className="mb-3 font-semibold">{title}</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {list.map((o) => <OptionCard key={o.id} compact selected={ab[key] === o.id} onClick={() => setAb({ ...ab, [key]: o.id })} title={o.label} />)}
                  </div>
                </Card>
              ))}
              <RunBar icon={<SplitSquareHorizontal className="size-4" />} label="Correr test" onRun={() => {
                const r = simulateAb({ ...ab, budget: AB_BUDGETS.find((b) => b.id === ab.budget)!.total }, attempt);
                setAbRes(r);
                log({ tool: 'ab', label: 'A/B test', metric: r.significant ? `Gana ${r.winner} (p ${dec(r.pValue, 3)})` : `Sin ganador (p ${dec(r.pValue, 2)})` });
              }} />
              {abRes && <AbResultCard ab={abRes} />}
            </>
          )}

          {tool === 'campaign' && (
            <>
              <CampaignBuilder cfg={camp} onChange={setCamp} business={business} />
              <RunBar disabled={!campaignReady(camp)} icon={<Rocket className="size-4" />} label="Simular" onRun={() => {
                const r = simulateCampaign({ ...camp, budget: Math.min(camp.budget, business.budget) }, business, attempt);
                setCampRes(r);
                log({ tool: 'campaign', label: 'Campaña', metric: `ROAS ${dec(r.roas, 1)} · ${r.orders} pedidos` }, r.roas);
              }} />
              {campRes && <CampaignReport result={campRes} business={business} />}
            </>
          )}
        </div>

        <aside className="xl:sticky xl:top-6 xl:h-fit">
          <Card className="p-5">
            <p className="label mb-3 flex items-center gap-1.5"><History className="size-3.5" /> Historial de esta sesión</p>
            {runs.length === 0 ? (
              <EmptyState title="Sin experimentos" body="Corré una simulación y compará acá los resultados." action={<FlaskConical className="size-5 text-ink-600" />} />
            ) : (
              <ul className="space-y-2">
                {runs.map((r) => (
                  <li key={r.at} className="rounded-lg bg-white/[0.02] px-3 py-2">
                    <p className="text-sm font-medium">{r.label}</p>
                    <p className="num text-xs text-ink-400">{r.metric}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </aside>
      </div>
    </div>
  );
}

function RunBar({ disabled, onRun, label, icon }: { disabled?: boolean; onRun: () => void; label: string; icon: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-ink-900/95 p-3">
      <p className="text-sm text-ink-400">{disabled ? 'Completá la configuración.' : 'Configuración lista.'}</p>
      <Button disabled={disabled} onClick={onRun}>{icon}{label}</Button>
    </div>
  );
}
