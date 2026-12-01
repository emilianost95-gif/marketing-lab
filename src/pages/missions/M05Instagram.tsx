import { useState } from 'react';
import { Send } from 'lucide-react';
import { MissionShell } from '../../components/mission/MissionShell';
import { MissionComplete, type Breakdown } from '../../components/mission/MissionComplete';
import { IgBuilder, IgResults, IG_FIELDS } from '../../components/sim/Instagram';
import { Button } from '../../components/ui/Button';
import { useProgress, type CompletionOutcome } from '../../context/ProgressContext';
import { useDraft } from '../../hooks/useDraft';
import { simulateInstagram, type IgChoices, type IgResult } from '../../services/simulation/instagram';
import { NAMFRI, NAMFRI_PROFILE } from '../../data/business';

const STEPS = ['Configurar publicación', 'Resultados'];

export default function M05Instagram() {
  const { completeMission, state } = useProgress();
  const [choices, setChoices] = useDraft<IgChoices>('m05-ig', {});
  const [publishing, setPublishing] = useState(false);
  const [res, setRes] = useState<{ result: IgResult; outcome: CompletionOutcome } | null>(null);
  const ready = IG_FIELDS.every((f) => choices[f]);
  const missing = IG_FIELDS.filter((f) => !choices[f]).length;

  const publish = () => {
    setPublishing(true);
    window.setTimeout(() => {
      const attempts = state.missions.m05?.attempts ?? 0;
      const result = simulateInstagram(choices, NAMFRI, NAMFRI_PROFILE.kpis.igFollowers, attempts);
      const outcome = completeMission('m05', result.score, { orders: result.orders, reach: result.reach });
      setRes({ result, outcome });
      setPublishing(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 1400);
  };

  if (res) {
    const r = res.result;
    const breakdown: Breakdown[] = [
      { label: 'Pedidos vs. la mejor combinación posible', points: r.score, max: 100, note: 'Las métricas de vanidad (likes, alcance) no puntúan: el objetivo de Ñamfri son pedidos.' },
    ];
    return (
      <MissionShell id="m05" steps={STEPS} step={1}>
        <MissionComplete id="m05" score={r.score} outcome={res.outcome} breakdown={breakdown} onRetry={() => setRes(null)}>
          <IgResults result={r} choices={choices} />
        </MissionComplete>
      </MissionShell>
    );
  }

  return (
    <MissionShell id="m05" steps={STEPS} step={0}>
      <p className="mb-5 text-ink-300">
        Armá una publicación para la cuenta de Ñamfri ({NAMFRI_PROFILE.kpis.igFollowers.toLocaleString('es-CL')} seguidores). El objetivo es <strong className="text-ink-100">generar pedidos</strong>. Los resultados dependen de cada decisión y de cómo se combinan entre sí.
      </p>
      <IgBuilder choices={choices} onChange={setChoices} />
      <div className="sticky bottom-[calc(5rem+env(safe-area-inset-bottom))] z-20 mt-5 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-ink-900/95 p-3 backdrop-blur lg:bottom-4">
        <p className="text-sm text-ink-400">{ready ? 'Todo listo para publicar.' : `Faltan ${missing} decisión(es).`}</p>
        <Button disabled={!ready || publishing} onClick={publish}>
          {publishing ? <><span className="size-4 animate-spin rounded-full border-2 border-ink-950/30 border-t-ink-950" /> Publicando…</> : <><Send className="size-4" /> Publicar</>}
        </Button>
      </div>
    </MissionShell>
  );
}
