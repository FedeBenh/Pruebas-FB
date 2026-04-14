import type { WorldCountry, WorldCountryCode } from '../worldBank.types';

interface CountrySelectorProps {
  countries: WorldCountry[];
  value: WorldCountryCode;
  onChange: (value: WorldCountryCode) => void;
}

export function CountrySelector({ countries, value, onChange }: CountrySelectorProps) {
  return (
    <label className="worldSelector">
      Pais
      <select value={value} onChange={(event) => onChange(event.target.value as WorldCountryCode)}>
        {countries.map((country) => (
          <option value={country.code} key={country.code}>
            {country.name}
          </option>
        ))}
      </select>
    </label>
  );
}
