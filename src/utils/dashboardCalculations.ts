import type { ChartPoint, DashboardFilters, KpiMetric, SalesRecord } from '../types/dashboard';
import { formatCompactCurrency, formatCurrency, formatNumber, formatPercent } from './formatters';

export function filterSalesRecords(records: SalesRecord[], filters: DashboardFilters) {
  const start = new Date(filters.startDate).getTime();
  const end = new Date(filters.endDate).getTime();

  return records.filter((record) => {
    const recordDate = new Date(record.date).getTime();
    return (
      recordDate >= start &&
      recordDate <= end &&
      (filters.region === 'all' || record.region === filters.region) &&
      (filters.category === 'all' || record.category === filters.category) &&
      (filters.channel === 'all' || record.channel === filters.channel) &&
      (filters.salesRep === 'all' || record.salesRep === filters.salesRep) &&
      (filters.status === 'all' || record.status === filters.status)
    );
  });
}

export function buildExecutiveKpis(records: SalesRecord[]): KpiMetric[] {
  const sales = sum(records, 'sales');
  const margin = sum(records, 'margin');
  const orders = sum(records, 'orders');
  const activeCustomers = unique(records, 'customer');
  const newCustomers = records.filter((record) => record.isNewCustomer).length;
  const target = sum(records, 'target');
  const operatingCost = sum(records, 'operatingCost');
  const netProfit = margin - operatingCost;
  const averageTicket = orders > 0 ? sales / orders : 0;
  const marginRate = sales > 0 ? (margin / sales) * 100 : 0;
  const targetRate = target > 0 ? (sales / target) * 100 : 0;
  const conversionRate = average(records, 'conversionRate');
  const deliveryDays = average(records, 'deliveryDays');
  const productsSold = sum(records, 'units');

  return [
    metric('sales', 'Ventas totales', formatCompactCurrency(sales), `${formatCurrency(sales)} acumulados`, growthLabel(records), 'teal', 'up'),
    metric('margin', 'Margen', formatCompactCurrency(margin), `${formatPercent(marginRate)} sobre ventas`, 'Rentabilidad operativa', 'green', 'up'),
    metric('orders', 'Pedidos', formatNumber(orders), `${records.length} operaciones`, 'Actividad comercial', 'amber', 'flat'),
    metric('ticket', 'Ticket medio', formatCurrency(averageTicket), 'Ingresos medios por pedido', 'Mix de valor', 'steel', 'up'),
    metric('customers', 'Clientes activos', formatNumber(activeCustomers), `${formatNumber(newCustomers)} nuevos clientes`, 'Base comercial', 'slate', 'flat'),
    metric('conversion', 'Tasa conversion', formatPercent(conversionRate), 'Media del pipeline', 'Embudo saludable', 'teal', 'up'),
    metric('units', 'Productos vendidos', formatNumber(productsSold), 'Unidades consolidadas', 'Rotacion comercial', 'amber', 'flat'),
    metric('opex', 'Coste operativo', formatCompactCurrency(operatingCost), `${formatPercent((operatingCost / Math.max(sales, 1)) * 100)} de ventas`, 'Control de costes', 'red', 'down'),
    metric('profit', 'Beneficio neto', formatCompactCurrency(netProfit), 'Margen menos coste operativo', 'Resultado neto', 'green', 'up'),
    metric('target', 'Cumplimiento objetivo', formatPercent(targetRate), `${formatCurrency(target)} objetivo`, targetRate >= 100 ? 'Objetivo superado' : 'En seguimiento', 'steel', targetRate >= 100 ? 'up' : 'flat'),
    metric('delivery', 'Tiempo entrega', `${deliveryDays.toFixed(1).replace('.', ',')} dias`, 'Media operativa', deliveryDays <= 7 ? 'SLA estable' : 'SLA tensionado', 'slate', deliveryDays <= 7 ? 'flat' : 'down'),
    metric('incidents', 'Incidencias', formatNumber(sum(records, 'incidents')), 'Casos registrados', 'Riesgo operacional', 'red', 'down')
  ];
}

export function aggregateMonthly(records: SalesRecord[]): ChartPoint[] {
  return byMonth(records).map(([label, monthRecords]) => ({
    label,
    value: sum(monthRecords, 'sales'),
    secondaryValue: sum(monthRecords, 'orders'),
    thirdValue: sum(monthRecords, 'target')
  }));
}

export function aggregateMarginByMonth(records: SalesRecord[]): ChartPoint[] {
  return byMonth(records).map(([label, monthRecords]) => ({
    label,
    value: sum(monthRecords, 'margin'),
    secondaryValue: (sum(monthRecords, 'margin') / Math.max(sum(monthRecords, 'sales'), 1)) * 100,
    thirdValue: sum(monthRecords, 'operatingCost')
  }));
}

export function aggregateCumulative(records: SalesRecord[]): ChartPoint[] {
  let runningSales = 0;
  let runningTarget = 0;
  return aggregateMonthly(records).map((point) => {
    runningSales += point.value;
    runningTarget += point.thirdValue ?? 0;
    return { label: point.label, value: runningSales, secondaryValue: runningTarget };
  });
}

export function aggregateByDimension(records: SalesRecord[], getKey: (record: SalesRecord) => string, key: keyof SalesRecord = 'sales') {
  return Object.entries(groupBy(records, getKey))
    .map(([label, group]) => ({ label, value: numericSum(group, key) }))
    .sort((a, b) => b.value - a.value);
}

export function aggregateTop(records: SalesRecord[], getKey: (record: SalesRecord) => string, limit = 8, key: keyof SalesRecord = 'sales') {
  return aggregateByDimension(records, getKey, key).slice(0, limit);
}

export function aggregateRepPerformance(records: SalesRecord[]) {
  return Object.entries(groupBy(records, (record) => record.salesRep))
    .map(([label, group]) => {
      const sales = sum(group, 'sales');
      const target = sum(group, 'target');
      return {
        label,
        value: sales,
        secondaryValue: target > 0 ? (sales / target) * 100 : 0,
        thirdValue: average(group, 'conversionRate')
      };
    })
    .sort((a, b) => b.value - a.value);
}

export function aggregateCustomers(records: SalesRecord[]) {
  return Object.entries(groupBy(records, (record) => record.customer))
    .map(([customer, group]) => ({
      customer,
      segment: group[0].customerSegment,
      region: group[0].region,
      sales: sum(group, 'sales'),
      orders: sum(group, 'orders'),
      frequency: group.length,
      ticket: sum(group, 'sales') / Math.max(sum(group, 'orders'), 1),
      conversion: average(group, 'conversionRate'),
      isNew: group.some((record) => record.isNewCustomer)
    }))
    .sort((a, b) => b.sales - a.sales);
}

export function aggregateProducts(records: SalesRecord[]) {
  return Object.entries(groupBy(records, (record) => record.product))
    .map(([product, group]) => ({
      product,
      category: group[0].category,
      sales: sum(group, 'sales'),
      margin: sum(group, 'margin'),
      units: sum(group, 'units'),
      orders: sum(group, 'orders'),
      marginRate: (sum(group, 'margin') / Math.max(sum(group, 'sales'), 1)) * 100,
      rotation: sum(group, 'units') / Math.max(group.length, 1)
    }))
    .sort((a, b) => b.sales - a.sales);
}

export function aggregateOperations(records: SalesRecord[]) {
  return Object.entries(groupBy(records, (record) => record.region))
    .map(([region, group]) => ({
      region,
      orders: sum(group, 'orders'),
      deliveryDays: average(group, 'deliveryDays'),
      incidents: sum(group, 'incidents'),
      workload: group.length
    }))
    .sort((a, b) => b.orders - a.orders);
}

export function stageFunnel(records: SalesRecord[]): ChartPoint[] {
  const order = ['Lead', 'Oportunidad', 'Propuesta', 'Negociacion', 'Ganado'];
  return order.map((stage) => ({
    label: stage,
    value: records.filter((record) => record.leadStage === stage).length * 12 + records.length / (order.indexOf(stage) + 1)
  }));
}

export function monthlyStack(records: SalesRecord[], dimension: 'channel' | 'region' | 'category') {
  const months = byMonth(records).map(([month]) => month);
  const keys = Array.from(new Set(records.map((record) => String(record[dimension]))));
  return { months, keys, grouped: groupBy(records, (record) => record.date.slice(0, 7)) };
}

export function heatmapData(records: SalesRecord[]) {
  const weekdays = ['Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab', 'Dom'];
  const regions = Array.from(new Set(records.map((record) => record.region)));
  const data = regions.flatMap((region, regionIndex) =>
    weekdays.map((_, dayIndex) => {
      const value = records
        .filter((record) => record.region === region && (new Date(record.date).getDay() + 6) % 7 === dayIndex)
        .reduce((total, record) => total + record.orders, 0);
      return [dayIndex, regionIndex, value];
    })
  );
  return { weekdays, regions, data };
}

export function summaryRows(records: SalesRecord[]) {
  return aggregateByDimension(records, (record) => record.region).map((point) => {
    const group = records.filter((record) => record.region === point.label);
    return {
      label: point.label,
      sales: sum(group, 'sales'),
      margin: sum(group, 'margin'),
      orders: sum(group, 'orders'),
      targetRate: (sum(group, 'sales') / Math.max(sum(group, 'target'), 1)) * 100
    };
  });
}

export function total(records: SalesRecord[], key: keyof SalesRecord) {
  return numericSum(records, key);
}

export function avg(records: SalesRecord[], key: keyof SalesRecord) {
  return average(records, key);
}

function metric(id: string, label: string, value: string, helper: string, delta: string, tone: KpiMetric['tone'], trend: KpiMetric['trend']): KpiMetric {
  return { id, label, value, helper, delta, tone, trend };
}

function byMonth(records: SalesRecord[]) {
  return Object.entries(groupBy(records, (record) => record.date.slice(0, 7))).sort(([a], [b]) => a.localeCompare(b));
}

function groupBy<T>(items: T[], getKey: (item: T) => string) {
  return items.reduce<Record<string, T[]>>((accumulator, item) => {
    const key = getKey(item);
    accumulator[key] = [...(accumulator[key] ?? []), item];
    return accumulator;
  }, {});
}

function sum(records: SalesRecord[], key: keyof SalesRecord) {
  return numericSum(records, key);
}

function numericSum(records: SalesRecord[], key: keyof SalesRecord) {
  return records.reduce((total, record) => total + (typeof record[key] === 'number' ? record[key] : 0), 0);
}

function average(records: SalesRecord[], key: keyof SalesRecord) {
  return records.length > 0 ? numericSum(records, key) / records.length : 0;
}

function unique(records: SalesRecord[], key: keyof SalesRecord) {
  return new Set(records.map((record) => record[key])).size;
}

function growthLabel(records: SalesRecord[]) {
  const monthly = aggregateMonthly(records);
  if (monthly.length < 2) {
    return 'Periodo unico';
  }

  const current = monthly[monthly.length - 1].value;
  const previous = monthly[monthly.length - 2].value;
  const growth = previous > 0 ? ((current - previous) / previous) * 100 : 0;
  return `${growth >= 0 ? '+' : ''}${formatPercent(growth)} vs mes anterior`;
}
