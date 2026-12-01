import { AnalyticsDashboard } from '../components/sim/AnalyticsDashboard';
import { PageHeader } from '../components/ui/Primitives';
import { ButtonLink } from '../components/ui/Button';

export default function Analytics() {
  return (
    <div>
      <PageHeader
        eyebrow="Datos · Ñamfri Burgers"
        title="Analytics"
        description="Ventas, pedidos, conversión, CAC, CPA y ROAS de los últimos 90 días, con comparación contra el período anterior. Pasá el cursor (o el dedo) sobre los gráficos para ver el detalle."
        actions={<ButtonLink to="/misiones/m09" variant="secondary">Interpretarlos en la Misión 09</ButtonLink>}
      />
      <AnalyticsDashboard />
      <div className="mt-6 grid gap-3 text-sm text-ink-400 sm:grid-cols-3">
        <p><strong className="text-ink-200">CAC</strong> = inversión en anuncios / clientes nuevos.</p>
        <p><strong className="text-ink-200">CPA</strong> = inversión en anuncios / pedidos atribuidos a anuncios.</p>
        <p><strong className="text-ink-200">ROAS</strong> = ingresos atribuidos / inversión en anuncios.</p>
      </div>
    </div>
  );
}
