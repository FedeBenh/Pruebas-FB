import type { KpiMetric } from '../types/dashboard';

interface KpiCardProps {
  metric: KpiMetric;
}

export function KpiCard({ metric }: KpiCardProps) {
  return (
    <article className={`kpiCard kpiCard--${metric.tone}`}>
      <span className="kpiCard__label">{metric.label}</span>
      <strong className="kpiCard__value">{metric.value}</strong>
      <span className="kpiCard__helper">{metric.helper}</span>
      <span className={`kpiCard__delta kpiCard__delta--${metric.trend ?? 'flat'}`}>{metric.delta}</span>
    </article>
  );
}
