import type { EChartsOption } from 'echarts';
import { EChart } from '../../../components/EChart';
import type { WorldComparisonSeries, WorldIndicator } from '../worldBank.types';
import { formatWorldValue } from '../worldFormatters';

interface WorldComparisonChartProps {
  series: WorldComparisonSeries[];
  indicator: WorldIndicator;
}

export function WorldComparisonChart({ series, indicator }: WorldComparisonChartProps) {
  const years = Array.from(new Set(series.flatMap((item) => item.data.map((point) => point.year)))).sort((a, b) => a - b);
  const option: EChartsOption = {
    color: ['#006d68', '#2f6f9f', '#b7791f'],
    tooltip: {
      trigger: 'axis',
      valueFormatter: (value) => formatWorldValue(Number(value), indicator.unit)
    },
    legend: { top: 0, right: 0 },
    grid: { left: 58, right: 24, top: 42, bottom: 40 },
    xAxis: {
      type: 'category',
      data: years.map(String),
      axisTick: { show: false },
      axisLine: { lineStyle: { color: '#d7dde2' } }
    },
    yAxis: {
      type: 'value',
      axisLabel: { formatter: (value: number) => formatWorldValue(value, indicator.unit, true) },
      splitLine: { lineStyle: { color: '#edf1f4' } }
    },
    series: series.map((item) => ({
      name: item.country.name,
      type: 'line' as const,
      smooth: true,
      symbolSize: 6,
      data: years.map((year) => item.data.find((point) => point.year === year)?.value ?? null),
      lineStyle: { width: 3 }
    }))
  };

  return <EChart option={option} />;
}
