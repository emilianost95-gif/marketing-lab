import { useMemo, useState } from 'react';
import { ArrowRight, Check, Circle } from 'lucide-react';
import { MissionShell } from '../../components/mission/MissionShell';
import { MissionComplete, type Breakdown } from '../../components/mission/MissionComplete';
import { Button } from '../../components/ui/Button';
import { Card, Field, Pill } from '../../components/ui/Primitives';
import { useProgress, type CompletionOutcome } from '../../context/ProgressContext';
import { useDraft } from '../../hooks/useDraft';
import { cx } from '../../utils/format';

const STEPS = ['Editor', 'Evaluación'];
interface Copy { hook: string; benefit: string; offer: string; cta: string }
const EMPTY: Copy = { hook: '', benefit: '', offer: '', cta: '' };

type Check = { label: string; ok: boolean };
function checks(c: Copy): Record<keyof Copy, Check[]> {
  const h = c.hook.trim(), b = c.benefit.trim(), o = c.offer.trim(), t = c.cta.trim();
  const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
  return {
    hook: [
      { label: 'Corto: menos de 10 palabras', ok: words(h) > 0 && words(h) <= 10 },
      { label: 'Genera tensión: pregunta, contraste o momento', ok: /\?|¿|otra|hoy|viernes|cansad|no cocin|basta|aburrid|hambre/i.test(h) },
      { label: 'No empieza hablando de la marca', ok: h.length > 0 && !/^(ñamfri|namfri|somos|nosotros|en ñamfri)/i.test(h) },
    ],
    benefit: [
      { label: 'Habla de lo que gana la persona', ok: /(tu|tus|vos|te |sin |disfrut|resolv|llega|caliente|comé|comer)/i.test(b) },
      { label: 'Incluye una prueba concreta', ok: /(smash|molid|brioche|plancha|vacuno|casero|35|min|artesanal)/i.test(b) },
      { label: 'Evita adjetivos vacíos ("la mejor", "increíble")', ok: b.length > 0 && !/(la mejor|incre[ií]ble|la m[aá]s rica|espectacular)/i.test(b) },
    ],
    offer: [
      { label: 'Es concreta (qué obtengo)', ok: /(gratis|bebida|\d|familiar|incluye|\+|regalo|postre)/i.test(o) },
      { label: 'Tiene un motivo para actuar ahora', ok: /(hoy|viernes|s[aá]bado|solo|hasta|este|esta noche|fin de semana)/i.test(o) },
      { label: 'No destruye el margen (sin 2x1 ni 50%)', ok: o.length > 0 && !/(2x1|2 x 1|50 ?%|mitad de precio)/i.test(o) },
    ],
    cta: [
      { label: 'Empieza con un verbo de acción', ok: /^(ped|escrib|toc|mand|reserv|hac|compr|ped[ií]la|asegur)/i.test(t) },
      { label: 'Dice dónde o cómo', ok: /(whatsapp|link|web|mensaje|bio|aqu[ií]|ac[aá])/i.test(t) },
      { label: 'Sin fricción (1 paso)', ok: t.length > 0 && !/(llam[aá]|and[aá] al local|descarg|registr)/i.test(t) },
    ],
  };
}

const ALT: Copy = {
  hook: '¿Viernes y cero ganas de cocinar?',
  benefit: 'Smash de vacuno molido esta mañana, en pan brioche horneado en casa y en tu puerta en 35 minutos. Jugosa, de verdad.',
  offer: 'Solo este viernes: Combo Familiar + bebida 1,5 L gratis.',
  cta: 'Pedila por WhatsApp: tocá el link y mandá "VIERNES".',
};

const PRINCIPLES = [
  { name: 'Hook de identificación', body: 'La pregunta nombra el momento exacto (viernes) y el dolor (no querer cocinar). Carlos se reconoce en 1 segundo.' },
  { name: 'Beneficio > característica', body: '"Carne molida en el día" es característica; "en tu puerta en 35 minutos, jugosa" es lo que gana la persona. Van juntas: una da prueba, la otra da deseo.' },
  { name: 'Especificidad', body: 'Datos concretos (molida hoy, 35 min, 1,5 L) son creíbles; "la mejor burger" no.' },
  { name: 'Urgencia real', body: '"Solo este viernes" reduce la postergación sin inventar escasez falsa.' },
  { name: 'CTA sin fricción + medible', body: 'Un verbo, un canal y una palabra clave ("VIERNES") que además permite medir cuántos pedidos vinieron de esta pieza.' },
];

export default function M04Copy() {
  const { completeMission } = useProgress();
  const [copy, setCopy] = useDraft<Copy>('m04-copy', EMPTY);
  const [result, setResult] = useState<{ score: number; outcome: CompletionOutcome; breakdown: Breakdown[] } | null>(null);
  const c = useMemo(() => checks(copy), [copy]);
  const filled = Object.values(copy).every((v) => v.trim().length > 2);
  const totalWords = Object.values(copy).join(' ').split(/\s+/).filter(Boolean).length;

  const finish = () => {
    const part = (k: keyof Copy) => (c[k].filter((x) => x.ok).length / c[k].length) * 22;
    const brevity = totalWords <= 55 ? 12 : totalWords <= 75 ? 6 : 0;
    const score = Math.round(part('hook') + part('benefit') + part('offer') + part('cta') + brevity);
    const breakdown: Breakdown[] = (['hook', 'benefit', 'offer', 'cta'] as const).map((k) => ({
      label: { hook: 'Hook', benefit: 'Beneficio', offer: 'Oferta', cta: 'CTA' }[k],
      points: part(k), max: 22,
      note: c[k].filter((x) => !x.ok).map((x) => x.label).join(' · ') || 'Cumple todo.',
    }));
    breakdown.push({ label: 'Brevedad', points: brevity, max: 12, note: `${totalWords} palabras en total (ideal ≤ 55).` });
    const outcome = completeMission('m04', score, { copy });
    setResult({ score, outcome, breakdown });
  };

  if (result) {
    return (
      <MissionShell id="m04" steps={STEPS} step={1}>
        <MissionComplete id="m04" score={result.score} outcome={result.outcome} breakdown={result.breakdown} onRetry={() => setResult(null)}>
          <div className="grid gap-4 md:grid-cols-2">
            <PostPreview title="Tu versión" copy={copy} />
            <PostPreview title="Versión alternativa" copy={ALT} highlight />
          </div>
          <Card className="p-5">
            <p className="label mb-3">Principios de copywriting usados en la alternativa</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {PRINCIPLES.map((p) => (
                <div key={p.name} className="rounded-lg bg-white/[0.02] p-3">
                  <p className="text-sm font-semibold text-ink-100">{p.name}</p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-400">{p.body}</p>
                </div>
              ))}
            </div>
          </Card>
        </MissionComplete>
      </MissionShell>
    );
  }

  const parts: { key: keyof Copy; label: string; hint: string; placeholder: string; rows: number }[] = [
    { key: 'hook', label: 'Hook', hint: 'Detiene el scroll', placeholder: '¿Otra burger seca de cadena?', rows: 1 },
    { key: 'benefit', label: 'Beneficio', hint: 'Qué gana la persona', placeholder: 'Smash de carne molida hoy, en tu puerta en 35 minutos…', rows: 3 },
    { key: 'offer', label: 'Oferta', hint: 'Por qué ahora', placeholder: 'Este viernes: Combo Familiar + bebida…', rows: 2 },
    { key: 'cta', label: 'CTA', hint: 'Qué hacer exactamente', placeholder: 'Pedila ahora por WhatsApp.', rows: 1 },
  ];

  return (
    <MissionShell id="m04" steps={STEPS} step={0}>
      <p className="mb-5 text-ink-300">Escribí un anuncio para Ñamfri Burgers dirigido a familias, para publicar el viernes. Las casillas se validan mientras escribís: usalas como guía, no como receta.</p>
      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <Card className="space-y-5 p-5 sm:p-6">
          {parts.map((p) => (
            <div key={p.key}>
              <Field label={p.label} hint={p.hint}>
                <textarea rows={p.rows} className="input resize-none" placeholder={p.placeholder} value={copy[p.key]} onChange={(e) => setCopy({ ...copy, [p.key]: e.target.value })} />
              </Field>
              <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                {c[p.key].map((x) => (
                  <li key={x.label} className={cx('flex items-center gap-1.5 text-xs transition', x.ok ? 'text-basil-400' : 'text-ink-500')}>
                    {x.ok ? <Check className="size-3.5" /> : <Circle className="size-3" />}{x.label}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="flex items-center justify-between border-t border-white/[0.06] pt-4">
            <Pill tone={totalWords <= 55 ? 'basil' : 'cheese'}>{totalWords} palabras</Pill>
            <Button disabled={!filled} onClick={finish}>Evaluar copy <ArrowRight className="size-4" /></Button>
          </div>
        </Card>
        <div className="lg:sticky lg:top-6 lg:h-fit"><PostPreview title="Vista previa" copy={copy} /></div>
      </div>
    </MissionShell>
  );
}

function PostPreview({ title, copy, highlight }: { title: string; copy: Copy; highlight?: boolean }) {
  return (
    <div>
      <p className="label mb-2">{title}</p>
      <div className={cx('overflow-hidden rounded-2xl border bg-ink-900', highlight ? 'border-basil-500/30' : 'border-white/10')}>
        <div className="flex items-center gap-2 px-3 py-2.5">
          <span className="size-7 rounded-full bg-gradient-to-br from-ember-500 to-cheese-400" />
          <div><p className="text-xs font-semibold">namfriburgers</p><p className="text-[10px] text-ink-500">Publicidad</p></div>
        </div>
        <div className="relative grid aspect-[4/3] place-items-center overflow-hidden bg-[radial-gradient(circle_at_50%_60%,#3a1a10,#0d0d10_70%)]">
          <div className="relative size-40 rounded-full border-[10px] border-[#c98a3e] bg-[radial-gradient(circle,#e8b04a_0%,#d9772e_55%,#b5461f_100%)] shadow-[0_20px_60px_-10px_rgb(255_90_54/0.5)]">
            {[[25, 28], [58, 20], [68, 55], [38, 62], [15, 50], [45, 40]].map(([x, y], i) => <span key={i} className="absolute size-4 rounded-full bg-[#8e1f12]" style={{ left: `${x}%`, top: `${y}%` }} />)}
          </div>
          {copy.hook && <p className="absolute inset-x-4 top-4 text-center font-display text-lg font-bold leading-tight text-white drop-shadow">{copy.hook}</p>}
        </div>
        <div className="space-y-2 p-3.5 text-sm">
          <p className="text-ink-200"><span className="font-semibold">namfriburgers</span> {copy.benefit || <span className="text-ink-600">Beneficio…</span>}</p>
          {copy.offer && <p className="font-medium text-cheese-400">{copy.offer}</p>}
          <div className="rounded-lg bg-white/[0.06] px-3 py-2 text-center text-xs font-semibold text-ink-100">{copy.cta || 'CTA…'}</div>
        </div>
      </div>
    </div>
  );
}
