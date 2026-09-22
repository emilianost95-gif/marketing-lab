import { useState } from 'react';
import { Rocket } from 'lucide-react';
import { MissionShell } from '../../components/mission/MissionShell';
import { MissionComplete, type Breakdown } from '../../components/mission/MissionComplete';
import { CampaignBuilder, CampaignReport, campaignReady } from '../../components/sim/Campaign';
import { Button } from '../../components/ui/Button';
import { useProgress, type CompletionOutcome } from '../../context/ProgressContext';
import { useDraft } from '../../hooks/useDraft';
import { simulateCampaign, type CampaignConfig, type CampaignResult } from '../../services/simulation/campaign';
import { LUCA_PIZZA } from '../../data/business';
import { clp, dec } from '../../utils/format';

const STEPS = ['Planificar campaña', 'Informe'];
const INITIAL: CampaignConfig = { choices: {}, tactics: [], budget: 200_000, hook: '', cta: '' };

export default function M10Campaign() {
  const { completeMission, state } = useProgress();
  const [cfg, setCfg] = useDraft<CampaignConfig>('m10-campaign', INITIAL);
  const [running, setRunning] = useState(false);
  const [res, setRes] = useState<{ result: CampaignResult; outcome: CompletionOutcome } | null>(null);
  const ready = campaignReady(cfg);

  const launch = () => {
    setRunning(true);
    window.setTimeout(() => {
      const result = simulateCampaign(cfg, LUCA_PIZZA, state.missions.m10?.attempts ?? 0);
      const outcome = completeMission('m10', result.score, { roas: result.roas, orders: result.orders, revenue: result.revenue });
      setRes({ result, outcome });
      setRunning(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 1800);
  };

  if (res) {
    const r = res.result;
    const cohSum = r.impacts.filter((i) => i.kind === 'coherence').reduce((a, i) => a + i.effect, 0);
    const breakdown: Breakdown[] = [
      { label: 'Rentabilidad (ROAS)', points: Math.min(60, Math.pow(Math.min(1, r.roas / 5), 0.7) * 60), max: 60, note: `ROAS ${dec(r.roas, 1)} — ingresos ${clp(r.revenue)}` },
      { label: 'Coherencia estratégica', points: Math.max(0, Math.min(25, (0.5 + cohSum * 1.6) * 25)), max: 25 },
      { label: 'Objetivo alineado al problema', points: cfg.choices.objective === 'orders' || cfg.choices.objective === 'retention' ? 15 : 5, max: 15 },
    ];
    return (
      <MissionShell id="m10" steps={STEPS} step={1}>
        <MissionComplete id="m10" score={r.score} outcome={res.outcome} breakdown={breakdown} onRetry={() => setRes(null)}>
          <CampaignReport result={r} business={LUCA_PIZZA} />
        </MissionComplete>
      </MissionShell>
    );
  }

  return (
    <MissionShell id="m10" steps={STEPS} step={0}>
      <p className="mb-5 text-ink-300">
        La misión final. Diseñá una campaña completa de 14 días para Luca Pizza con hasta {clp(LUCA_PIZZA.budget)}. Todo lo que aprendiste cuenta: cada pieza suma o resta por sí sola, y además <strong className="text-ink-100">las piezas tienen que encajar entre sí</strong>.
      </p>
      <CampaignBuilder cfg={cfg} onChange={setCfg} business={LUCA_PIZZA} />
      <div className="sticky bottom-[calc(5rem+env(safe-area-inset-bottom))] z-20 mt-5 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-ink-900/95 p-3 backdrop-blur lg:bottom-4">
        <p className="text-sm text-ink-400">{ready ? `Listo para lanzar con ${clp(cfg.budget)}.` : 'Completá todas las decisiones y el copy.'}</p>
        <Button disabled={!ready || running} onClick={launch}>
          {running ? <><span className="size-4 animate-spin rounded-full border-2 border-ink-950/30 border-t-ink-950" /> Simulando 14 días…</> : <><Rocket className="size-4" /> Lanzar campaña</>}
        </Button>
      </div>
    </MissionShell>
  );
}
