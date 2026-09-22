import { cx, num, pct } from '../../utils/format';

export interface FunnelStage { id: string; label: string; value: number }

/**
 * Embudo visual: el ancho de cada barra es proporcional (en escala raíz, para que
 * las etapas chicas sigan siendo visibles) y entre etapas se muestra la tasa de paso.
 * Opcionalmente, las transiciones son seleccionables (Misión 07).
 */
export function Funnel({ stages, selected, onSelect, highlight, benchmarks }: {
  stages: FunnelStage[];
  selected?: string;
  onSelect?: (transitionId: string) => void;
  /** Id de la transición a resaltar (p.ej. la fuga real, después de responder) */
  highlight?: string;
  /** Tasa esperable por transición, para comparar */
  benchmarks?: Record<string, number>;
}) {
  const max = stages[0]?.value || 1;
  return (
    <div className="space-y-1">
      {stages.map((s, i) => {
        const width = Math.max(8, Math.sqrt(s.value / max) * 100);
        const next = stages[i + 1];
        const tId = next ? `${s.id}->${next.id}` : '';
        const rate = next ? next.value / (s.value || 1) : 0;
        const bench = benchmarks?.[tId];
        const isSel = selected === tId;
        const isHi = highlight === tId;
        return (
          <div key={s.id}>
            <div className="flex items-center gap-3">
              <div className="w-24 shrink-0 text-right sm:w-32">
                <p className="text-xs font-medium text-ink-300 sm:text-sm">{s.label}</p>
              </div>
              <div className="relative flex-1">
                <div
                  className="flex h-10 items-center justify-end rounded-lg bg-gradient-to-r from-ember-600/80 to-ember-400/70 px-3 transition-all duration-700"
                  style={{ width: `${width}%`, opacity: 1 - i * 0.1 }}
                >
                  <span className="num text-sm font-semibold text-ink-950">{num(s.value)}</span>
                </div>
              </div>
            </div>
            {next && (
              <div className="flex items-center gap-3 py-1">
                <div className="w-24 shrink-0 sm:w-32" />
                <button
                  type="button"
                  disabled={!onSelect}
                  onClick={() => onSelect?.(tId)}
                  className={cx(
                    'flex items-center gap-2 rounded-lg border px-2.5 py-1 text-xs transition',
                    onSelect ? 'cursor-pointer hover:border-white/25' : 'cursor-default',
                    isHi ? 'border-danger-400/60 bg-danger-400/10 text-danger-400'
                      : isSel ? 'border-ember-500/60 bg-ember-500/10 text-ember-300'
                        : 'border-white/[0.08] text-ink-400',
                  )}
                >
                  <span aria-hidden>↓</span>
                  <span className="num font-semibold">{pct(rate)}</span>
                  <span>pasa a la siguiente etapa</span>
                  {bench !== undefined && <span className="text-ink-500">· esperable ~{pct(bench, 0)}</span>}
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
