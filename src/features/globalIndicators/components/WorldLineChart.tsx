import type { EChartsOption } from 'echarts';
import { EChart } from '../../../components/EChart';
import type { WorldIndicator, WorldIndicatorPoint } from '../worldBank.types';
import { formatWorldValue } from '../worldFormatters';

interface WorldLineChartProps {
  data: WorldIndicatorPoint[];
  indicator: WorldIndicator;
}

export function WorldLineChart({ data, indicator }: WorldLineChartProps) {
  const option: EChartsOption = {
    color: ['#006d68'],
    tooltip: {
      trigger: 'axis',
      valueFormatter: (value) => formatWorldValue(Number(value), indicator.unit)
    },
    grid: { left: 58, right: 24, top: 36, bottom: 46 },
    xAxis: {
      type: 'category',
      data: data.map((point) => String(point.year)),
      axisTick: { show: false },
      axisLine: { lineStyle: { color: '#d7dde2' } }
    },
    yAxis: {
      type: 'value',
      axisLabel: { formatter: (value: number) => formatWorldValue(value, indicator.unit, true) },
      splitLine: { lineStyle: { color: '#edf1f4' } }
    },
    dataZoom: [{ type: 'inside' }, { type: 'slider', height: 18, bottom: 12 }],
    series: [
      {
        name: indicator.name,
        type: 'line',
        smooth: true,
        data: data.map((point) => point.value),
        symbolSize: 7,
        areaStyle: { color: 'rgba(0, 109, 104, 0.12)' },
        lineStyle: { width: 3 }
      }
    ]
  };

  return <EChart option={option} height="lg" />;
}
