import { ChartPanel } from '../../components/ChartPanel';
import { EChart } from '../../components/EChart';
import { KpiCard } from '../../components/KpiCard';
import { WorldIndicatorsPage } from '../globalIndicators/WorldIndicatorsPage';
import type { DashboardSection, KpiMetric, SalesRecord } from '../../types/dashboard';
import { formatCurrency, formatNumber, formatPercent } from '../../utils/formatters';
import {
  aggregateByDimension,
  aggregateCumulative,
  aggregateCustomers,
  aggregateMarginByMonth,
  aggregateMonthly,
  aggregateOperations,
  aggregateProducts,
  aggregateRepPerformance,
  aggregateTop,
  avg,
  heatmapData,
  monthlyStack,
  stageFunnel,
  summaryRows,
  total
} from '../../utils/dashboardCalculations';
import { SalesDataGrid } from './SalesDataGrid';
import {
  bubbleOption,
  candlestickOption,
  categorySalesOption,
  comboTargetOption,
  contributionOption,
  funnelOption,
  gaugeOption,
  heatmapOption,
  horizontalBarOption,
  marginByMonthOption,
  monthlySalesOption,
  polarOption,
  radarOption,
  scatterTicketFrequencyOption,
  stackedBarOption,
  sunburstOption,
  treemapOption,
  waterfallOption
} from './chartOptions';

interface DashboardViewsProps {
  section: DashboardSection;
  records: SalesRecord[];
  kpis: KpiMetric[];
}

type ViewProps = Omit<DashboardViewsProps, 'section'>;

export function DashboardViews({ section, records, kpis }: DashboardViewsProps) {
  const props = { records, kpis };

  switch (section) {
    case 'sales':
      return <SalesView {...props} />;
    case 'customers':
      return <CustomersView {...props} />;
    case 'products':
      return <ProductsView {...props} />;
    case 'finance':
      return <FinanceView {...props} />;
    case 'operations':
      return <OperationsView {...props} />;
    case 'geography':
      return <GeographyView {...props} />;
    case 'commercial':
      return <CommercialView {...props} />;
    case 'detail':
      return <DetailView {...props} />;
    case 'showcase':
      return <ShowcaseView {...props} />;
    case 'globalIndicators':
      return <WorldIndicatorsPage />;
    default:
      return <ExecutiveView {...props} />;
  }
}

function ExecutiveView({ records, kpis }: ViewProps) {
  const monthly = aggregateMonthly(records);
  const margin = aggregateMarginByMonth(records);
  const channelMix = aggregateByDimension(records, (record) => record.channel);
  const topCustomers = aggregateTop(records, (record) => record.customer, 7);

  return (
    <>
      <Hero title="Resumen ejecutivo" subtitle="Visión consolidada del negocio, margen y rendimiento comercial." signal="87%" signalLabel="Pipeline saludable" />
      <KpiStrip kpis={takeKpis(kpis, ['sales', 'margin', 'orders', 'ticket', 'customers', 'profit'])} />
      <section className="chartsGrid">
        <ChartPanel title="Ventas mensuales" eyebrow="Tendencia" size="wide"><EChart option={monthlySalesOption(monthly)} /></ChartPanel>
        <ChartPanel title="Mix por canal" eyebrow="Distribucion"><EChart option={categorySalesOption(channelMix)} /></ChartPanel>
        <ChartPanel title="Margen mensual" eyebrow="Rentabilidad" size="wide"><EChart option={marginByMonthOption(margin)} /></ChartPanel>
        <ChartPanel title="Top clientes" eyebrow="Ranking"><EChart option={horizontalBarOption(topCustomers)} /></ChartPanel>
      </section>
      <SummaryTable title="Resumen por region" rows={summaryRows(records)} />
    </>
  );
}

function SalesView({ records, kpis }: ViewProps) {
  const monthly = aggregateMonthly(records);
  const stack = monthlyStack(records, 'channel');
  return (
    <>
      <Hero title="Ventas" subtitle="Evolución, comparativa mensual, objetivo y contribución por canal." signal={formatPercent(targetRate(records))} signalLabel="Cumplimiento" />
      <KpiStrip kpis={takeKpis(kpis, ['sales', 'orders', 'ticket', 'target'])} />
      <section className="chartsGrid">
        <ChartPanel title="Evolución temporal" eyebrow="Area line" size="wide"><EChart option={monthlySalesOption(monthly)} /></ChartPanel>
        <ChartPanel title="Ventas por canal" eyebrow="Stacked bar"><EChart option={stackedBarOption(stack.months, stack.keys, stack.grouped, 'channel')} /></ChartPanel>
        <ChartPanel title="Objetivo vs real" eyebrow="Combo"><EChart option={comboTargetOption(monthly)} /></ChartPanel>
        <ChartPanel title="Waterfall mensual" eyebrow="Cascada"><EChart option={waterfallOption(monthly)} /></ChartPanel>
      </section>
      <SummaryTable title="Tabla resumida de ventas" rows={summaryRows(records)} />
    </>
  );
}

function CustomersView({ records, kpis }: ViewProps) {
  const customers = aggregateCustomers(records);
  const segment = aggregateByDimension(records, (record) => record.customerSegment);
  const newVsRecurring = [
    { label: 'Nuevos', value: records.filter((record) => record.isNewCustomer).length },
    { label: 'Recurrentes', value: records.filter((record) => !record.isNewCustomer).length }
  ];
  return (
    <>
      <Hero title="Clientes" subtitle="Segmentación, recurrencia, frecuencia de compra y avance de pipeline." signal={formatNumber(customers.length)} signalLabel="Clientes activos" />
      <KpiStrip kpis={takeKpis(kpis, ['customers', 'conversion', 'ticket', 'sales'])} />
      <section className="chartsGrid">
        <ChartPanel title="Nuevos vs recurrentes" eyebrow="Doughnut"><EChart option={categorySalesOption(newVsRecurring)} /></ChartPanel>
        <ChartPanel title="Segmentacion" eyebrow="Pie"><EChart option={categorySalesOption(segment, false)} /></ChartPanel>
        <ChartPanel title="Ticket vs frecuencia" eyebrow="Scatter" size="wide"><EChart option={scatterTicketFrequencyOption(customers)} /></ChartPanel>
        <ChartPanel title="Embudo de conversion" eyebrow="Funnel"><EChart option={funnelOption(stageFunnel(records))} /></ChartPanel>
      </section>
      <CustomerTable rows={customers} />
    </>
  );
}

function ProductsView({ records, kpis }: ViewProps) {
  const products = aggregateProducts(records);
  const category = aggregateByDimension(records, (record) => record.category);
  return (
    <>
      <Hero title="Productos" subtitle="Portfolio, familias, rotación y margen por producto." signal={formatNumber(total(records, 'units'))} signalLabel="Unidades vendidas" />
      <KpiStrip kpis={takeKpis(kpis, ['units', 'sales', 'margin', 'profit'])} />
      <section className="chartsGrid">
        <ChartPanel title="Ventas por categoria" eyebrow="Bar"><EChart option={contributionOption(category)} /></ChartPanel>
        <ChartPanel title="Treemap por familias" eyebrow="Treemap"><EChart option={treemapOption(products)} /></ChartPanel>
        <ChartPanel title="Top productos" eyebrow="Ranking" size="wide"><EChart option={horizontalBarOption(products.slice(0, 8).map((product) => ({ label: product.product, value: product.sales })))} /></ChartPanel>
        <ChartPanel title="Margen por producto" eyebrow="Sunburst"><EChart option={sunburstOption(products)} /></ChartPanel>
      </section>
      <ProductTable rows={products} />
    </>
  );
}

function FinanceView({ records, kpis }: ViewProps) {
  const monthly = aggregateMonthly(records);
  const margin = aggregateMarginByMonth(records);
  const cumulative = aggregateCumulative(records);
  return (
    <>
      <Hero title="Finanzas" subtitle="Ingresos, costes, beneficio neto y cumplimiento presupuestario." signal={formatCompactRatio(records)} signalLabel="Margen neto" />
      <KpiStrip kpis={takeKpis(kpis, ['sales', 'opex', 'profit', 'target'])} />
      <section className="chartsGrid">
        <ChartPanel title="Ingresos y objetivo" eyebrow="Combo" size="wide"><EChart option={comboTargetOption(monthly)} /></ChartPanel>
        <ChartPanel title="Cumplimiento" eyebrow="Gauge"><EChart option={gaugeOption(targetRate(records))} /></ChartPanel>
        <ChartPanel title="Costes y margen" eyebrow="Series multiples"><EChart option={marginByMonthOption(margin)} /></ChartPanel>
        <ChartPanel title="Evolución acumulada" eyebrow="Acumulado"><EChart option={monthlySalesOption(cumulative)} /></ChartPanel>
        <ChartPanel title="Cascada financiera" eyebrow="Waterfall" size="wide"><EChart option={waterfallOption(monthly)} /></ChartPanel>
      </section>
    </>
  );
}

function OperationsView({ records, kpis }: ViewProps) {
  const operations = aggregateOperations(records);
  const workload = aggregateByDimension(records, (record) => record.region, 'orders');
  return (
    <>
      <Hero title="Operaciones" subtitle="SLA, entregas, incidencias y carga operativa por zona." signal={`${avg(records, 'deliveryDays').toFixed(1).replace('.', ',')} dias`} signalLabel="Entrega media" />
      <KpiStrip kpis={takeKpis(kpis, ['delivery', 'incidents', 'orders', 'opex'])} />
      <section className="chartsGrid">
        <ChartPanel title="Heatmap operativo" eyebrow="Heatmap" size="wide"><EChart option={heatmapOption(heatmapData(records))} /></ChartPanel>
        <ChartPanel title="Carga operativa" eyebrow="Horizontal bar"><EChart option={horizontalBarOption(workload, 'Pedidos')} /></ChartPanel>
        <ChartPanel title="Entregas por region" eyebrow="Polar"><EChart option={polarOption(operations.map((item) => ({ label: item.region, value: item.deliveryDays })))} /></ChartPanel>
        <ChartPanel title="Incidencias" eyebrow="Bar"><EChart option={contributionOption(operations.map((item) => ({ label: item.region, value: item.incidents })))} /></ChartPanel>
      </section>
      <OperationsTable rows={operations} />
    </>
  );
}

function GeographyView({ records, kpis }: ViewProps) {
  const region = aggregateByDimension(records, (record) => record.region);
  const stack = monthlyStack(records, 'region');
  return (
    <>
      <Hero title="Geografia" subtitle="Resultados por región, comparativa territorial y rankings zonales." signal={region[0]?.label ?? 'Sin datos'} signalLabel="Region lider" />
      <KpiStrip kpis={takeKpis(kpis, ['sales', 'margin', 'customers', 'target'])} />
      <section className="chartsGrid">
        <ChartPanel title="Resultados por region" eyebrow="Bar"><EChart option={contributionOption(region)} /></ChartPanel>
        <ChartPanel title="Distribucion por zonas" eyebrow="Doughnut"><EChart option={categorySalesOption(region)} /></ChartPanel>
        <ChartPanel title="Comparativa territorial" eyebrow="Stacked bar" size="wide"><EChart option={stackedBarOption(stack.months, stack.keys, stack.grouped, 'region')} /></ChartPanel>
        <ChartPanel title="Ranking regional" eyebrow="Top N"><EChart option={horizontalBarOption(region)} /></ChartPanel>
      </section>
      <SummaryTable title="Tabla agregada por region" rows={summaryRows(records)} />
    </>
  );
}

function CommercialView({ records, kpis }: ViewProps) {
  const reps = aggregateRepPerformance(records);
  return (
    <>
      <Hero title="Rendimiento comercial" subtitle="Ranking de comerciales, cumplimiento, conversión y radar comparativo." signal={reps[0]?.label ?? 'Sin datos'} signalLabel="Top comercial" />
      <KpiStrip kpis={takeKpis(kpis, ['conversion', 'target', 'sales', 'orders'])} />
      <section className="chartsGrid">
        <ChartPanel title="Ranking comerciales" eyebrow="Top N"><EChart option={horizontalBarOption(reps)} /></ChartPanel>
        <ChartPanel title="Cumplimiento objetivo" eyebrow="Bar"><EChart option={contributionOption(reps.map((rep) => ({ label: rep.label, value: rep.secondaryValue ?? 0 })))} /></ChartPanel>
        <ChartPanel title="Scatter comparativo" eyebrow="Bubble" size="wide"><EChart option={bubbleOption(records)} /></ChartPanel>
        <ChartPanel title="Radar por equipo" eyebrow="Radar"><EChart option={radarOption(reps.slice(0, 6))} /></ChartPanel>
      </section>
      <CommercialTable rows={reps} />
    </>
  );
}

function DetailView({ records, kpis }: ViewProps) {
  return (
    <>
      <Hero title="Tabla detallada" subtitle="Vista potente centrada en AG Grid Community con filtros, ordenación y paginación." signal={formatNumber(records.length)} signalLabel="Operaciones" />
      <KpiStrip kpis={takeKpis(kpis, ['sales', 'margin', 'orders', 'ticket'])} />
      <SalesDataGrid records={records} />
    </>
  );
}

function ShowcaseView({ records, kpis }: ViewProps) {
  const monthly = aggregateMonthly(records);
  const products = aggregateProducts(records);
  const categories = aggregateByDimension(records, (record) => record.category);
  const reps = aggregateRepPerformance(records);
  return (
    <>
      <Hero title="Showcase de graficas" subtitle="Catálogo visual ordenado de capacidades de Apache ECharts aplicado a datos BI." signal="18+" signalLabel="Visualizaciones" />
      <KpiStrip kpis={takeKpis(kpis, ['sales', 'profit', 'conversion', 'target'])} />
      <section className="showcaseGrid">
        <ChartPanel title="Line + area" eyebrow="Line"><EChart option={monthlySalesOption(monthly)} height="sm" /></ChartPanel>
        <ChartPanel title="Bar + line" eyebrow="Combo"><EChart option={comboTargetOption(monthly)} height="sm" /></ChartPanel>
        <ChartPanel title="Doughnut" eyebrow="Pie"><EChart option={categorySalesOption(categories)} height="sm" /></ChartPanel>
        <ChartPanel title="Horizontal ranking" eyebrow="Top N"><EChart option={horizontalBarOption(aggregateTop(records, (record) => record.customer, 6))} height="sm" /></ChartPanel>
        <ChartPanel title="Funnel" eyebrow="Pipeline"><EChart option={funnelOption(stageFunnel(records))} height="sm" /></ChartPanel>
        <ChartPanel title="Gauge" eyebrow="Objetivo"><EChart option={gaugeOption(targetRate(records))} height="sm" /></ChartPanel>
        <ChartPanel title="Heatmap" eyebrow="Operacion"><EChart option={heatmapOption(heatmapData(records))} height="sm" /></ChartPanel>
        <ChartPanel title="Treemap" eyebrow="Jerarquia"><EChart option={treemapOption(products)} height="sm" /></ChartPanel>
        <ChartPanel title="Sunburst" eyebrow="Jerarquia radial"><EChart option={sunburstOption(products)} height="sm" /></ChartPanel>
        <ChartPanel title="Radar" eyebrow="Equipo"><EChart option={radarOption(reps.slice(0, 6))} height="sm" /></ChartPanel>
        <ChartPanel title="Candlestick simulado" eyebrow="Finanzas"><EChart option={candlestickOption(monthly)} height="sm" /></ChartPanel>
        <ChartPanel title="Polar" eyebrow="Circular"><EChart option={polarOption(categories)} height="sm" /></ChartPanel>
      </section>
    </>
  );
}

function Hero({ title, subtitle, signal, signalLabel }: { title: string; subtitle: string; signal: string; signalLabel: string }) {
  return (
    <section className="dashboardHero">
      <div>
        <span className="sectionEyebrow">Business showroom</span>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
      <div className="heroSignal">
        <span>{signalLabel}</span>
        <strong>{signal}</strong>
      </div>
    </section>
  );
}

function KpiStrip({ kpis }: { kpis: KpiMetric[] }) {
  return <section className="kpiGrid" aria-label="Indicadores">{kpis.map((metric) => <KpiCard metric={metric} key={metric.id} />)}</section>;
}

function SummaryTable({ title, rows }: { title: string; rows: Array<{ label: string; sales: number; margin: number; orders: number; targetRate: number }> }) {
  return (
    <section className="simpleTablePanel">
      <TableHeader title={title} count={rows.length} />
      <table>
        <thead><tr><th>Region</th><th>Ventas</th><th>Margen</th><th>Pedidos</th><th>Objetivo</th></tr></thead>
        <tbody>{rows.map((row) => <tr key={row.label}><td>{row.label}</td><td>{formatCurrency(row.sales)}</td><td>{formatCurrency(row.margin)}</td><td>{formatNumber(row.orders)}</td><td>{formatPercent(row.targetRate)}</td></tr>)}</tbody>
      </table>
    </section>
  );
}

function CustomerTable({ rows }: { rows: ReturnType<typeof aggregateCustomers> }) {
  return (
    <section className="simpleTablePanel">
      <TableHeader title="Tabla de clientes" count={rows.length} />
      <table>
        <thead><tr><th>Cliente</th><th>Segmento</th><th>Region</th><th>Ventas</th><th>Ticket</th><th>Conversion</th></tr></thead>
        <tbody>{rows.slice(0, 12).map((row) => <tr key={row.customer}><td>{row.customer}</td><td>{row.segment}</td><td>{row.region}</td><td>{formatCurrency(row.sales)}</td><td>{formatCurrency(row.ticket)}</td><td>{formatPercent(row.conversion)}</td></tr>)}</tbody>
      </table>
    </section>
  );
}

function ProductTable({ rows }: { rows: ReturnType<typeof aggregateProducts> }) {
  return (
    <section className="simpleTablePanel">
      <TableHeader title="Tabla de productos" count={rows.length} />
      <table>
        <thead><tr><th>Producto</th><th>Categoria</th><th>Ventas</th><th>Margen</th><th>Unidades</th><th>Rotacion</th></tr></thead>
        <tbody>{rows.map((row) => <tr key={row.product}><td>{row.product}</td><td>{row.category}</td><td>{formatCurrency(row.sales)}</td><td>{formatPercent(row.marginRate)}</td><td>{formatNumber(row.units)}</td><td>{formatNumber(Math.round(row.rotation))}</td></tr>)}</tbody>
      </table>
    </section>
  );
}

function OperationsTable({ rows }: { rows: ReturnType<typeof aggregateOperations> }) {
  return (
    <section className="simpleTablePanel">
      <TableHeader title="Tabla operativa" count={rows.length} />
      <table>
        <thead><tr><th>Region</th><th>Pedidos</th><th>Entrega media</th><th>Incidencias</th><th>Carga</th></tr></thead>
        <tbody>{rows.map((row) => <tr key={row.region}><td>{row.region}</td><td>{formatNumber(row.orders)}</td><td>{row.deliveryDays.toFixed(1).replace('.', ',')} dias</td><td>{formatNumber(row.incidents)}</td><td>{formatNumber(row.workload)}</td></tr>)}</tbody>
      </table>
    </section>
  );
}

function CommercialTable({ rows }: { rows: ReturnType<typeof aggregateRepPerformance> }) {
  return (
    <section className="simpleTablePanel">
      <TableHeader title="Tabla comercial" count={rows.length} />
      <table>
        <thead><tr><th>Comercial</th><th>Ventas</th><th>Cumplimiento</th><th>Conversion</th></tr></thead>
        <tbody>{rows.map((row) => <tr key={row.label}><td>{row.label}</td><td>{formatCurrency(row.value)}</td><td>{formatPercent(row.secondaryValue ?? 0)}</td><td>{formatPercent(row.thirdValue ?? 0)}</td></tr>)}</tbody>
      </table>
    </section>
  );
}

function TableHeader({ title, count }: { title: string; count: number }) {
  return (
    <div className="dataPanel__header">
      <div><span className="sectionEyebrow">Tabla</span><h2>{title}</h2></div>
      <span>{count} filas</span>
    </div>
  );
}

function takeKpis(kpis: KpiMetric[], ids: string[]) {
  return ids.map((id) => kpis.find((kpi) => kpi.id === id)).filter((kpi): kpi is KpiMetric => Boolean(kpi));
}

function targetRate(records: SalesRecord[]) {
  return (total(records, 'sales') / Math.max(total(records, 'target'), 1)) * 100;
}

function formatCompactRatio(records: SalesRecord[]) {
  return formatPercent(((total(records, 'margin') - total(records, 'operatingCost')) / Math.max(total(records, 'sales'), 1)) * 100);
}
