import { useEffect, useRef, useState } from 'react';
import { ArrowUp, RotateCcw } from 'lucide-react';
import { useCoach } from '../../context/CoachContext';
import { cx } from '../../utils/format';

const SUGGESTIONS = [
  'Quiero hacer publicidad para todos',
  '¿Conviene hacer un 2x1?',
  '¿Cuál es la respuesta correcta?',
  '¿Por qué la gente no termina comprando?',
  'Mi ROAS es 2, ¿está bien?',
];

export function CoachAvatar({ className }: { className?: string }) {
  return (
    <span className={cx('relative grid size-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-ember-500 to-ember-600 text-ink-950', className)}>
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <path d="M9 9a3 3 0 1 1 4 2.8c-.6.3-1 .8-1 1.5V14" />
        <circle cx="12" cy="18" r="0.6" fill="currentColor" />
      </svg>
      <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-ink-900 bg-basil-500" />
    </span>
  );
}

export function ChatPanel({ className, compact }: { className?: string; compact?: boolean }) {
  const { messages, thinking, send, clear, missionId, providerName } = useCoach();
  const [text, setText] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [messages, thinking]);

  const submit = (t = text) => {
    if (!t.trim() || thinking) return;
    send(t);
    setText('');
  };

  return (
    <div className={cx('flex min-h-0 flex-col', className)}>
      <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
        <div className="flex items-center gap-3">
          <CoachAvatar />
          <div>
            <p className="text-sm font-semibold">Marketing Coach</p>
            <p className="font-mono text-[10px] uppercase tracking-wider text-ink-500">{providerName}{missionId ? ` · misión ${missionId.slice(1)}` : ''}</p>
          </div>
        </div>
        <button onClick={clear} className="rounded-lg p-2 text-ink-500 hover:bg-white/5 hover:text-ink-200" title="Nueva conversación"><RotateCcw className="size-4" /></button>
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {messages.map((m, i) => (
          <div key={i} className={cx('flex animate-rise gap-2.5', m.role === 'user' && 'justify-end')}>
            {m.role === 'coach' && <CoachAvatar className="size-7" />}
            <p className={cx('max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed', m.role === 'coach' ? 'rounded-tl-md bg-white/[0.05] text-ink-200' : 'rounded-tr-md bg-ember-500 text-ink-950')}>
              {m.text}
            </p>
          </div>
        ))}
        {thinking && (
          <div className="flex gap-2.5">
            <CoachAvatar className="size-7" />
            <div className="flex items-center gap-1 rounded-2xl rounded-tl-md bg-white/[0.05] px-4 py-3">
              {[0, 1, 2].map((d) => <span key={d} className="size-1.5 animate-pulse-soft rounded-full bg-ink-300" style={{ animationDelay: `${d * 0.2}s` }} />)}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {messages.length <= 2 && (
        <div className={cx('flex gap-2 overflow-x-auto px-4 pb-2', compact ? 'flex-nowrap' : 'flex-wrap')}>
          {SUGGESTIONS.map((s) => (
            <button key={s} onClick={() => submit(s)} className="shrink-0 rounded-full border border-white/10 px-3 py-1.5 text-xs text-ink-300 transition hover:border-white/25 hover:text-ink-100">{s}</button>
          ))}
        </div>
      )}

      <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="border-t border-white/[0.06] p-3">
        <div className="flex items-end gap-2 rounded-xl border border-white/10 bg-ink-850 p-1.5 focus-within:border-ember-500/50">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); } }}
            rows={1}
            placeholder="Contale al Coach qué estás pensando…"
            className="max-h-32 min-h-[36px] flex-1 resize-none bg-transparent px-2 py-2 text-sm outline-none placeholder:text-ink-500"
          />
          <button type="submit" disabled={!text.trim() || thinking} className="grid size-9 place-items-center rounded-lg bg-ember-500 text-ink-950 transition disabled:bg-ink-700 disabled:text-ink-500" aria-label="Enviar">
            <ArrowUp className="size-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
