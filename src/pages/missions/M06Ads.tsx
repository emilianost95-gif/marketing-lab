import { useState } from 'react';
import { Play } from 'lucide-react';
import { MissionShell } from '../../components/mission/MissionShell';
import { MissionComplete, type Breakdown } from '../../components/mission/MissionComplete';
import { AdsBuilder, AdsResults } from '../../components/sim/Ads';
import { ChoiceRationale } from '../../components/mission/DecisionFeedback';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Primitives';
import { useProgress, type CompletionOutcome } from '../../context/ProgressContext';
import { useDraft } from '../../hooks/useDraft';
import { AD_CREATIVES, AD_DESTINATIONS, AD_OBJECTIVES, AD_PLACEMENTS, simulateAds, type AdConfig, type AdResult } from '../../services/simulation/ads';
import { LUCA_PIZZA } from '../../data/business';
import { clp, dec } from '../../utils/format';

const STEPS = ['Configurar campaña', 'Resultados'];
const BUDGET = 100_000;
const INITIAL: AdConfig = { objective: '', creative: '', placement: '', destination: '', allocation: {} };

export default function M06Ads() {
  const { completeMission, state } = useProgress();
  const [cfg, setCfg] = useDraft<AdConfig>('m06-ads', INITIAL);
  const [running, setRunning] = useState(false);
  const [res, setRes] = useState<{ result: AdResult; outcome: CompletionOutcome } | null>(null);
  const allocated = Object.values(cfg.allocation).reduce((a, b) => a + b, 0);
  const ready = cfg.objective && cfg.creative && cfg.placement && cfg.destination && allocated === BUDGET;

  const run = () => {
    setRunning(true);
    window.setTimeout(() => {
      const result = simulateAds(cfg, LUCA_PIZZA, state.missions.m06?.attempts ?? 0);
      const outcome = completeMission('m06', result.score, { roas: result.total.roas, orders: result.total.orders });
      setRes({ result, outcome });
      setRunning(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 1600);
  };

  if (res) {
    const r = res.result;
    const breakdown: Breakdown[] = [{ label: 'ROAS logrado (máximo con ~6x)', points: r.score, max: 100, note: `ROAS ${dec(r.total.roas, 2)}x · equilibrio ${dec(r.breakEvenRoas, 1)}x con margen del ${Math.round(LUCA_PIZZA.grossMargin * 100)}%.` }];
    const picks = [
      AD_OBJECTIVES.find((x) => x.id === cfg.objective),
      AD_CREATIVES.find((x) => x.id === cfg.creative),
      AD_PLACEMENTS.find((x) => x.id === cfg.placement),
      AD_DESTINATIONS.find((x) => x.id === cfg.destination),
    ].filter(Boolean);
    return (
      <MissionShell id="m06" steps={STEPS} step={1}>
        <MissionComplete id="m06" score={r.score} outcome={res.outcome} breakdown={breakdown} onRetry={() => setRes(null)}>
          <AdsResults result={r} />
          <Card className="p-5">
            <p className="label mb-3">Por qué tus decisiones dieron este resultado</p>
            <div className="grid gap-3 md:grid-cols-2">
              {picks.map((p) => p && <ChoiceRationale key={p.id} label={p.label} why={p.why} worksIf={p.worksIf} risk={p.risk} />)}
            </div>
          </Card>
        </MissionComplete>
      </MissionShell>
    );
  }

  return (
    <MissionShell id="m06" steps={STEPS} step={0}>
      <p className="mb-5 text-ink-300">
        Tenés <strong className="text-ink-100">{clp(BUDGET)}</strong> para una campaña de Meta Ads de 7 días. Decidí a quién mostrarle, qué, dónde y hacia dónde llevar el clic. Recordá: Luca tiene un margen de {Math.round(LUCA_PIZZA.grossMargin * 100)}%, así que necesita un ROAS de ~{dec(1 / LUCA_PIZZA.grossMargin, 1)}x solo para no perder plata en la primera compra.
      </p>
      <AdsBuilder cfg={cfg} onChange={setCfg} budget={BUDGET} />
      <div className="sticky bottom-[calc(5rem+env(safe-area-inset-bottom))] z-20 mt-5 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-ink-900/95 p-3 backdrop-blur lg:bottom-4">
        <p className="text-sm text-ink-400">{ready ? 'Campaña lista.' : allocated !== BUDGET ? `Asigná todo el presupuesto (${clp(BUDGET - allocated)} pendiente).` : 'Completá todas las decisiones.'}</p>
        <Button disabled={!ready || running} onClick={run}>
          {running ? <><span className="size-4 animate-spin rounded-full border-2 border-ink-950/30 border-t-ink-950" /> Corriendo 7 días…</> : <><Play className="size-4" /> Lanzar campaña</>}
        </Button>
      </div>
    </MissionShell>
  );
}
