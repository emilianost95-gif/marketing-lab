import type { ReactNode } from 'react';
import { Check } from 'lucide-react';
import { cx } from '../../utils/format';

export function OptionCard({ selected, onClick, title, detail, children, disabled, compact }: {
  selected: boolean; onClick: () => void; title: ReactNode; detail?: ReactNode; children?: ReactNode; disabled?: boolean; compact?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={selected}
      className={cx(
        'group relative w-full rounded-xl border text-left transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-500/50',
        compact ? 'px-3.5 py-3' : 'px-4 py-3.5',
        selected
          ? 'border-ember-500/60 bg-ember-500/[0.08] shadow-[0_0_0_1px_rgb(255_90_54/0.25)]'
          : 'border-white/[0.08] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]',
        disabled && 'cursor-default opacity-60 hover:border-white/[0.08] hover:bg-white/[0.02]',
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className={cx(
            'mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border transition',
            selected ? 'border-ember-500 bg-ember-500 text-ink-950' : 'border-white/20 group-hover:border-white/40',
          )}
        >
          {selected && <Check className="size-3" strokeWidth={3} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium text-ink-100">{title}</span>
          {detail && <span className="mt-0.5 block text-xs leading-relaxed text-ink-400">{detail}</span>}
          {children}
        </span>
      </div>
    </button>
  );
}
