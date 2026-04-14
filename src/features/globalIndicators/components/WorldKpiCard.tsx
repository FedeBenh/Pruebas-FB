import type { WorldIndicator, WorldIndicatorPoint } from '../worldBank.types';
import { formatWorldValue } from '../worldFormatters';

interface WorldKpiCardProps {
  point?: WorldIndicatorPoint;
  previousPoint?: WorldIndicatorPoint;
  indicator: WorldIndicator;
}

export function WorldKpiCard({ point, previousPoint, indicator }: WorldKpiCardProps) {
  const delta = point && previousPoint ? ((point.value - previousPoint.value) / Math.max(Math.abs(previousPoint.value), 1)) * 100 : 0;

  return (
    <article className="worldKpiCard">
      <span className="sectionEyebrow">Valor mas reciente</span>
      <strong>{point ? formatWorldValue(point.value, indicator.unit) : 'Sin dato'}</strong>
      <span>{point ? `${indicator.name} en ${point.countryName}, ${point.year}` : indicator.description}</span>
      {point && previousPoint && (
        <small className={delta >= 0 ? 'worldKpiCard__deltaUp' : 'worldKpiCard__deltaDown'}>
          {delta >= 0 ? '+' : ''}
          {delta.toFixed(2).replace('.', ',')}% vs {previousPoint.year}
        </small>
      )}
    </article>
  );
}
