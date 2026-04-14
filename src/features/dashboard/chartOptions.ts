import type { EChartsOption } from 'echarts';
import type { ChartPoint, SalesRecord } from '../../types/dashboard';
import { formatCompactCurrency, formatCurrency, formatMonthLabel, formatNumber, formatPercent } from '../../utils/formatters';

const palette = ['#006d68', '#2f6f9f', '#b7791f', '#12805c', '#d14f3f', '#6b7280', '#4b8b76', '#8a6f3d'];
const grid = { left: 54, right: 24, top: 42, bottom: 42 };

export function monthlySalesOption(points: ChartPoint[]): EChartsOption {
  return cartesian({
    legend: ['Ventas', 'Objetivo'],
    x: points.map((point) => formatMonthLabel(point.label)),
    series: [
      line('Ventas', points.map((point) => point.value), true, '#006d68'),
      line('Objetivo', points.map((point) => point.thirdValue ?? 0), false, '#b7791f')
    ]
  });
}

export function marginByMonthOption(points: ChartPoint[]): EChartsOption {
  return {
    color: ['#12805c', '#2f6f9f', '#d14f3f'],
    tooltip: { trigger: 'axis' },
    legend: { top: 0, right: 0 },
    grid,
    xAxis: categoryAxis(points.map((point) => formatMonthLabel(point.label))),
    yAxis: [
      valueAxis((value) => formatCompactCurrency(value)),
      { type: 'value', axisLabel: { formatter: (value: number) => formatPercent(value) }, splitLine: { show: false } }
    ],
    series: [
      bar('Margen', points.map((point) => point.value), '#12805c'),
      bar('Coste operativo', points.map((point) => point.thirdValue ?? 0), '#d14f3f'),
      { ...line('Margen %', points.map((point) => point.secondaryValue ?? 0), false, '#2f6f9f'), yAxisIndex: 1 }
    ]
  };
}

export function categorySalesOption(points: ChartPoint[], doughnut = true): EChartsOption {
  return {
    color: palette,
    tooltip: { trigger: 'item', valueFormatter: (value) => formatCurrency(Number(value)) },
    legend: { bottom: 0, left: 'center' },
    series: [
      {
        name: 'Ventas',
        type: 'pie',
        radius: doughnut ? ['52%', '76%'] : '72%',
        center: ['50%', '44%'],
        itemStyle: { borderColor: '#ffffff', borderWidth: 3 },
        label: { formatter: '{b}', color: '#273238' },
        data: points.map((point) => ({ name: point.label, value: point.value }))
      }
    ]
  };
}

export function horizontalBarOption(points: ChartPoint[], title = 'Ventas'): EChartsOption {
  const ordered = [...points].reverse();
  return {
    color: ['#2f6f9f'],
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, valueFormatter: (value) => formatCurrency(Number(value)) },
    grid: { left: 132, right: 22, top: 20, bottom: 20 },
    xAxis: valueAxis((value) => formatCompactCurrency(value)),
    yAxis: { type: 'category', data: ordered.map((point) => point.label), axisTick: { show: false }, axisLine: { show: false } },
    series: [{ name: title, type: 'bar', data: ordered.map((point) => point.value), barWidth: 18, itemStyle: { borderRadius: [0, 4, 4, 0] } }]
  };
}

export function stackedBarOption(months: string[], keys: string[], recordsByMonth: Record<string, SalesRecord[]>, dimension: keyof SalesRecord): EChartsOption {
  return {
    color: palette,
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: { top: 0, right: 0 },
    grid,
    xAxis: categoryAxis(months.map(formatMonthLabel)),
    yAxis: valueAxis((value) => formatCompactCurrency(value)),
    series: keys.map((key) => ({
      name: key,
      type: 'bar',
      stack: 'total',
      barWidth: 22,
      data: months.map((month) => recordsByMonth[month]?.filter((record) => record[dimension] === key).reduce((total, record) => total + record.sales, 0) ?? 0)
    }))
  };
}

export function comboTargetOption(points: ChartPoint[]): EChartsOption {
  return {
    color: ['#006d68', '#b7791f'],
    tooltip: { trigger: 'axis' },
    legend: { top: 0, right: 0 },
    grid,
    xAxis: categoryAxis(points.map((point) => formatMonthLabel(point.label))),
    yAxis: valueAxis((value) => formatCompactCurrency(value)),
    series: [
      bar('Real', points.map((point) => point.value), '#006d68'),
      line('Objetivo', points.map((point) => point.thirdValue ?? 0), false, '#b7791f')
    ]
  };
}

export function waterfallOption(points: ChartPoint[]): EChartsOption {
  const values = points.map((point, index) => (index === 0 ? point.value : point.value - points[index - 1].value));
  let baseline = 0;
  const helpers = values.map((value) => {
    const start = baseline;
    baseline += value;
    return Math.min(start, baseline);
  });
  return {
    color: ['transparent', '#006d68'],
    tooltip: { trigger: 'axis', valueFormatter: (value) => formatCurrency(Number(value)) },
    grid,
    xAxis: categoryAxis(points.map((point) => formatMonthLabel(point.label))),
    yAxis: valueAxis((value) => formatCompactCurrency(value)),
    series: [
      { name: 'Base', type: 'bar', stack: 'waterfall', data: helpers, itemStyle: { color: 'transparent' }, emphasis: { disabled: true } },
      { name: 'Variacion', type: 'bar', stack: 'waterfall', data: values.map(Math.abs), itemStyle: { borderRadius: [4, 4, 0, 0] } }
    ]
  };
}

export function funnelOption(points: ChartPoint[]): EChartsOption {
  return {
    color: palette,
    tooltip: { trigger: 'item', valueFormatter: (value) => formatNumber(Number(value)) },
    series: [
      {
        name: 'Pipeline',
        type: 'funnel',
        left: '8%',
        top: 18,
        width: '84%',
        height: '84%',
        sort: 'descending',
        gap: 4,
        label: { position: 'inside', formatter: '{b}' },
        itemStyle: { borderColor: '#ffffff', borderWidth: 2 },
        data: points.map((point) => ({ name: point.label, value: Math.round(point.value) }))
      }
    ]
  };
}

export function scatterTicketFrequencyOption(customers: Array<{ customer: string; ticket: number; frequency: number; sales: number; conversion: number }>): EChartsOption {
  return {
    color: ['#006d68'],
    tooltip: {
      formatter: (params: any) => {
        const data = params.data as [number, number, number, string, number];
        return `${data[3]}<br/>Ticket: ${formatCurrency(data[0])}<br/>Frecuencia: ${formatNumber(data[1])}<br/>Conversion: ${formatPercent(data[4])}`;
      }
    },
    grid,
    xAxis: { ...valueAxis((value) => formatCompactCurrency(value)), name: 'Ticket' },
    yAxis: { ...valueAxis((value) => formatNumber(value)), name: 'Frecuencia' },
    series: [
      {
        name: 'Clientes',
        type: 'scatter',
        symbolSize: (data: number[]) => Math.max(10, Math.min(42, data[2] / 18000)),
        data: customers.map((customer) => [customer.ticket, customer.frequency, customer.sales, customer.customer, customer.conversion])
      }
    ]
  };
}

export function bubbleOption(records: SalesRecord[]): EChartsOption {
  const data = records.slice(0, 70).map((record) => [record.orders, record.margin, record.sales, record.customer, record.conversionRate]);
  return {
    color: ['#2f6f9f'],
    tooltip: {
      formatter: (params: any) => {
        const dataPoint = params.data as [number, number, number, string, number];
        return `${dataPoint[3]}<br/>Pedidos: ${formatNumber(dataPoint[0])}<br/>Margen: ${formatCurrency(dataPoint[1])}<br/>Ventas: ${formatCurrency(dataPoint[2])}`;
      }
    },
    grid,
    xAxis: { ...valueAxis((value) => formatNumber(value)), name: 'Pedidos' },
    yAxis: { ...valueAxis((value) => formatCompactCurrency(value)), name: 'Margen' },
    series: [{ name: 'Operacion', type: 'scatter', symbolSize: (data: number[]) => Math.max(8, Math.min(36, data[2] / 22000)), data }]
  };
}

export function gaugeOption(value: number): EChartsOption {
  return {
    series: [
      {
        type: 'gauge',
        min: 0,
        max: 140,
        progress: { show: true, width: 18 },
        axisLine: { lineStyle: { width: 18, color: [[0.75, '#d14f3f'], [1, '#b7791f'], [1.4, '#006d68']] } },
        axisTick: { show: false },
        splitLine: { length: 10, lineStyle: { color: '#87929a' } },
        pointer: { width: 5 },
        detail: { valueAnimation: true, formatter: (v: number) => formatPercent(v), fontSize: 24, fontWeight: 800 },
        data: [{ value: Math.round(value * 10) / 10, name: 'Objetivo' }]
      }
    ]
  };
}

export function heatmapOption(payload: { weekdays: string[]; regions: string[]; data: number[][] }): EChartsOption {
  return {
    tooltip: { position: 'top', valueFormatter: (value) => formatNumber(Number(value)) },
    grid: { left: 72, right: 24, top: 32, bottom: 34 },
    xAxis: { type: 'category', data: payload.weekdays, splitArea: { show: true } },
    yAxis: { type: 'category', data: payload.regions, splitArea: { show: true } },
    visualMap: { min: 0, max: Math.max(...payload.data.map((item) => item[2]), 1), calculable: true, orient: 'horizontal', left: 'center', bottom: 0, inRange: { color: ['#eaf3f1', '#006d68'] } },
    series: [{ name: 'Pedidos', type: 'heatmap', data: payload.data, label: { show: false }, emphasis: { itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.16)' } } }]
  };
}

export function treemapOption(products: Array<{ product: string; category: string; sales: number }>): EChartsOption {
  const grouped = products.reduce<Record<string, Array<{ name: string; value: number }>>>((acc, product) => {
    acc[product.category] = [...(acc[product.category] ?? []), { name: product.product, value: product.sales }];
    return acc;
  }, {});
  return {
    color: palette,
    tooltip: { valueFormatter: (value) => formatCurrency(Number(value)) },
    series: [{ type: 'treemap', roam: false, breadcrumb: { show: false }, label: { color: '#ffffff' }, data: Object.entries(grouped).map(([name, children]) => ({ name, value: children.reduce((total, child) => total + child.value, 0), children })) }]
  };
}

export function sunburstOption(products: Array<{ product: string; category: string; sales: number }>): EChartsOption {
  const grouped = products.reduce<Record<string, Array<{ name: string; value: number }>>>((acc, product) => {
    acc[product.category] = [...(acc[product.category] ?? []), { name: product.product, value: product.sales }];
    return acc;
  }, {});
  return {
    color: palette,
    tooltip: { valueFormatter: (value) => formatCurrency(Number(value)) },
    series: [{ type: 'sunburst', radius: [0, '92%'], label: { rotate: 'radial' }, data: Object.entries(grouped).map(([name, children]) => ({ name, children })) }]
  };
}

export function radarOption(points: ChartPoint[]): EChartsOption {
  const max = Math.max(...points.flatMap((point) => [point.value, point.secondaryValue ?? 0, point.thirdValue ?? 0]), 1);
  return {
    color: ['#006d68', '#b7791f', '#2f6f9f'],
    legend: { top: 0, right: 0 },
    radar: { radius: '68%', indicator: points.map((point) => ({ name: point.label, max })) },
    series: [
      {
        type: 'radar',
        data: [
          { name: 'Ventas', value: points.map((point) => point.value) },
          { name: 'Objetivo', value: points.map((point) => point.secondaryValue ?? 0) },
          { name: 'Conversion', value: points.map((point) => (point.thirdValue ?? 0) * (max / 100)) }
        ]
      }
    ]
  };
}

export function polarOption(points: ChartPoint[]): EChartsOption {
  return {
    color: ['#006d68'],
    angleAxis: { type: 'category', data: points.map((point) => point.label) },
    radiusAxis: {},
    polar: {},
    tooltip: { valueFormatter: (value) => formatCurrency(Number(value)) },
    series: [{ type: 'bar', data: points.map((point) => point.value), coordinateSystem: 'polar', roundCap: true }]
  };
}

export function candlestickOption(points: ChartPoint[]): EChartsOption {
  return {
    color: ['#12805c', '#d14f3f'],
    tooltip: { trigger: 'axis' },
    grid,
    xAxis: categoryAxis(points.map((point) => formatMonthLabel(point.label))),
    yAxis: valueAxis((value) => formatCompactCurrency(value)),
    series: [
      {
        type: 'candlestick',
        data: points.map((point, index) => {
          const open = point.value * (0.92 + (index % 3) * 0.02);
          const close = point.value;
          const low = Math.min(open, close) * 0.94;
          const high = Math.max(open, close) * 1.08;
          return [Math.round(open), Math.round(close), Math.round(low), Math.round(high)];
        })
      }
    ]
  };
}

export function contributionOption(points: ChartPoint[]): EChartsOption {
  return {
    color: palette,
    tooltip: { trigger: 'axis', valueFormatter: (value) => formatCurrency(Number(value)) },
    grid,
    xAxis: categoryAxis(points.map((point) => point.label)),
    yAxis: valueAxis((value) => formatCompactCurrency(value)),
    series: [{ name: 'Contribucion', type: 'bar', data: points.map((point) => point.value), barWidth: 24, itemStyle: { borderRadius: [4, 4, 0, 0] } }]
  };
}

function cartesian(config: { legend: string[]; x: string[]; series: unknown[] }): EChartsOption {
  return {
    color: palette,
    tooltip: { trigger: 'axis', valueFormatter: (value) => formatCurrency(Number(value)) },
    legend: { top: 0, right: 0, data: config.legend },
    grid,
    xAxis: categoryAxis(config.x),
    yAxis: valueAxis((value) => formatCompactCurrency(value)),
    series: config.series
  } as EChartsOption;
}

function categoryAxis(data: string[]) {
  return { type: 'category' as const, data, axisTick: { show: false }, axisLine: { lineStyle: { color: '#d7dde2' } } };
}

function valueAxis(formatter: (value: number) => string) {
  return { type: 'value' as const, axisLabel: { formatter }, splitLine: { lineStyle: { color: '#edf1f4' } } };
}

function line(name: string, data: number[], area: boolean, color: string) {
  return { name, type: 'line' as const, smooth: true, data, symbolSize: 7, areaStyle: area ? { color: `${color}22` } : undefined, lineStyle: { width: 3, color } };
}

function bar(name: string, data: number[], color: string) {
  return { name, type: 'bar' as const, data, barWidth: 20, itemStyle: { color, borderRadius: [4, 4, 0, 0] } };
}
