export type WorldCountryCode = 'es' | 'fr' | 'it';

export type WorldIndicatorCode = 'SP.POP.TOTL' | 'NY.GDP.MKTP.CD' | 'SP.DYN.LE00.IN' | 'SL.UEM.TOTL.ZS';

export interface WorldCountry {
  code: WorldCountryCode;
  name: string;
}

export interface WorldIndicator {
  code: WorldIndicatorCode;
  name: string;
  unit: 'number' | 'currency' | 'years' | 'percent';
  description: string;
}

export interface WorldBankApiCountry {
  id: string;
  value: string;
}

export interface WorldBankApiIndicator {
  id: string;
  value: string;
}

export interface WorldBankApiDatum {
  country: WorldBankApiCountry;
  countryiso3code: string;
  date: string;
  decimal: number;
  indicator: WorldBankApiIndicator;
  obs_status: string;
  unit: string;
  value: number | null;
}

export interface WorldBankApiMeta {
  page: number;
  pages: number;
  per_page: number;
  total: number;
  sourceid: string;
  lastupdated: string;
}

export type WorldBankApiResponse = [WorldBankApiMeta, WorldBankApiDatum[]];

export interface WorldIndicatorPoint {
  year: number;
  value: number;
  countryCode: WorldCountryCode;
  countryName: string;
  indicatorCode: WorldIndicatorCode;
  indicatorName: string;
}

export interface WorldComparisonSeries {
  country: WorldCountry;
  data: WorldIndicatorPoint[];
}

export interface WorldTableRow {
  id: string;
  year: number;
  value: number;
  country: string;
  indicator: string;
}
