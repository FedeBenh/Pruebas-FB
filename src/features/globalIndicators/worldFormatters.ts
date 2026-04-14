import { formatNumber } from '../../utils/formatters';
import type { WorldIndicator } from './worldBank.types';

const usdFormatter = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0
});

const compactUsdFormatter = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1
});

export function formatWorldValue(value: number, unit: WorldIndicator['unit'], compact = false) {
  if (unit === 'currency') {
    return compact ? compactUsdFormatter.format(value) : usdFormatter.format(value);
  }

  if (unit === 'percent') {
    return `${value.toFixed(2).replace('.', ',')}%`;
  }

  if (unit === 'years') {
    return `${value.toFixed(1).replace('.', ',')} anos`;
  }

  return compact ? new Intl.NumberFormat('es-ES', { notation: 'compact', maximumFractionDigits: 1 }).format(value) : formatNumber(Math.round(value));
}
