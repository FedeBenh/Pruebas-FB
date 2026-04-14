import type { WorldIndicator, WorldIndicatorCode } from '../worldBank.types';

interface IndicatorSelectorProps {
  indicators: WorldIndicator[];
  value: WorldIndicatorCode;
  onChange: (value: WorldIndicatorCode) => void;
}

export function IndicatorSelector({ indicators, value, onChange }: IndicatorSelectorProps) {
  return (
    <label className="worldSelector">
      Indicador
      <select value={value} onChange={(event) => onChange(event.target.value as WorldIndicatorCode)}>
        {indicators.map((indicator) => (
          <option value={indicator.code} key={indicator.code}>
            {indicator.name}
          </option>
        ))}
      </select>
    </label>
  );
}
