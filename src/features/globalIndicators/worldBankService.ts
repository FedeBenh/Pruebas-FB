import type {
  WorldBankApiResponse,
  WorldComparisonSeries,
  WorldCountry,
  WorldCountryCode,
  WorldIndicator,
  WorldIndicatorCode,
  WorldIndicatorPoint
} from './worldBank.types';

export const WORLD_COUNTRIES: WorldCountry[] = [
  { code: 'es', name: 'Espana' },
  { code: 'fr', name: 'Francia' },
  { code: 'it', name: 'Italia' }
];

export const WORLD_INDICATORS: WorldIndicator[] = [
  { code: 'SP.POP.TOTL', name: 'Poblacion', unit: 'number', description: 'Poblacion total anual' },
  { code: 'NY.GDP.MKTP.CD', name: 'PIB', unit: 'currency', description: 'Producto interior bruto en USD corrientes' },
  { code: 'SP.DYN.LE00.IN', name: 'Esperanza de vida', unit: 'years', description: 'Esperanza de vida al nacer' },
  { code: 'SL.UEM.TOTL.ZS', name: 'Desempleo', unit: 'percent', description: 'Tasa de desempleo total' }
];

const BASE_URL = 'https://api.worldbank.org/v2';

export async function fetchWorldIndicator(countryCode: WorldCountryCode, indicatorCode: WorldIndicatorCode): Promise<WorldIndicatorPoint[]> {
  const endpoint = buildWorldBankEndpoint(countryCode, indicatorCode);
  const response = await fetch(endpoint);

  if (!response.ok) {
    throw new Error(`World Bank API respondio con ${response.status}`);
  }

  const payload = (await response.json()) as WorldBankApiResponse;
  const rows = payload[1] ?? [];
  const country = WORLD_COUNTRIES.find((item) => item.code === countryCode);
  const indicator = WORLD_INDICATORS.find((item) => item.code === indicatorCode);

  return rows
    .filter((item) => item.value !== null)
    .map((item) => ({
      year: Number(item.date),
      value: item.value ?? 0,
      countryCode,
      countryName: item.country?.value ?? country?.name ?? countryCode.toUpperCase(),
      indicatorCode,
      indicatorName: item.indicator?.value ?? indicator?.name ?? indicatorCode
    }))
    .sort((a, b) => a.year - b.year);
}

export async function fetchWorldComparison(indicatorCode: WorldIndicatorCode): Promise<WorldComparisonSeries[]> {
  return Promise.all(
    WORLD_COUNTRIES.map(async (country) => ({
      country,
      data: await fetchWorldIndicator(country.code, indicatorCode)
    }))
  );
}

export function buildWorldBankEndpoint(countryCode: WorldCountryCode, indicatorCode: WorldIndicatorCode) {
  return `${BASE_URL}/country/${countryCode}/indicator/${indicatorCode}?format=json&per_page=80`;
}
