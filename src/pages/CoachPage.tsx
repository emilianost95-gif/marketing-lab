import { ChatPanel } from '../components/coach/ChatPanel';
import { Card, PageHeader } from '../components/ui/Primitives';

const PRINCIPLES = [
  { t: 'Pregunta, no responde', b: 'Si pedís la respuesta de un ejercicio, te devuelve una pregunta que te acerca a ella.' },
  { t: 'Usa los datos del negocio', b: 'Sus preguntas se apoyan en el margen, el presupuesto y el público del negocio activo.' },
  { t: 'Sabe en qué misión estás', b: 'Si lo abrís desde una misión, contextualiza sus preguntas.' },
];

export default function CoachPage() {
  return (
    <div>
      <PageHeader eyebrow="Asistente" title="Marketing Coach" description="Un profesor que usa el método socrático: te hace las preguntas que un buen mentor te haría, para que llegues vos a la respuesta." />
      <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
        <Card className="flex h-[70dvh] min-h-[480px] flex-col overflow-hidden"><ChatPanel className="h-full" /></Card>
        <div className="space-y-3">
          {PRINCIPLES.map((p) => (
            <Card key={p.t} className="p-4"><p className="text-sm font-semibold">{p.t}</p><p className="mt-1 text-xs leading-relaxed text-ink-400">{p.b}</p></Card>
          ))}
          <Card className="p-4">
            <p className="label">Integración IA</p>
            <p className="mt-1 text-xs leading-relaxed text-ink-400">Hoy funciona con un motor local, sin conexión. Está preparado para conectarse a una API de IA a través de un endpoint propio (variable <code className="num text-ink-300">VITE_COACH_ENDPOINT</code>), con el mismo comportamiento socrático.</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
