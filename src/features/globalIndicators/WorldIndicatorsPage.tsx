import { useEffect, useMemo, useState } from 'react';
import { ChartPanel } from '../../components/ChartPanel';
import { CountrySelector } from './components/CountrySelector';
import { IndicatorSelector } from './components/IndicatorSelector';
import { WorldComparisonChart } from './components/WorldComparisonChart';
import { WorldDataTable } from './components/WorldDataTable';
import { WorldKpiCard } from './components/WorldKpiCard';
import { WorldLineChart } from './components/WorldLineChart';
import { WORLD_COUNTRIES, WORLD_INDICATORS, buildWorldBankEndpoint, fetchWorldComparison, fetchWorldIndicator } from './worldBankService';
import type { WorldComparisonSeries, WorldCountryCode, WorldIndicatorCode, WorldIndicatorPoint, WorldTableRow } from './worldBank.types';

const initialCountry: WorldCountryCode = 'es';
const initialIndicator: WorldIndicatorCode = 'SP.POP.TOTL';

export function WorldIndicatorsPage() {
  const [countryCode, setCountryCode] = useState<WorldCountryCode>(initialCountry);
  const [indicatorCode, setIndicatorCode] = useState<WorldIndicatorCode>(initialIndicator);
  const [countryData, setCountryData] = useState<WorldIndicatorPoint[]>([]);
  const [comparisonData, setComparisonData] = useState<WorldComparisonSeries[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const country = WORLD_COUNTRIES.find((item) => item.code === countryCode) ?? WORLD_COUNTRIES[0];
  const indicator = WORLD_INDICATORS.find((item) => item.code === indicatorCode) ?? WORLD_INDICATORS[0];
  const latestPoint = countryData[countryData.length - 1];
  const previousPoint = countryData[countryData.length - 2];
  const tableRows = useMemo<WorldTableRow[]>(
    () =>
      countryData.map((point) => ({
        id: `${point.countryCode}-${point.indicatorCode}-${point.year}`,
        year: point.year,
        value: point.value,
        country: point.countryName,
        indicator: indicator.name
      })),
    [countryData, indicator.name]
  );

  useEffect(() => {
    let cancelled = false;

    async function loadWorldData() {
      setLoading(true);
      setError(null);

      try {
        const [selectedCountryData, comparison] = await Promise.all([fetchWorldIndicator(countryCode, indicatorCode), fetchWorldComparison(indicatorCode)]);

        if (!cancelled) {
          setCountryData(selectedCountryData);
          setComparisonData(comparison);
        }
      } catch (requestError) {
        if (!cancelled) {
          setCountryData([]);
          setComparisonData([]);
          setError(requestError instanceof Error ? requestError.message : 'No se pudieron cargar los indicadores globales');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadWorldData();

    return () => {
      cancelled = true;
    };
  }, [countryCode, indicatorCode]);

  return (
    <>
      <section className="dashboardHero">
        <div>
          <span className="sectionEyebrow">World Bank API</span>
          <h2>Indicadores globales</h2>
          <p>Datos reales del Banco Mundial para comparar paises, tendencias historicas y contexto macroeconomico.</p>
        </div>
        <div className="heroSignal">
          <span>Endpoint activo</span>
          <strong>API</strong>
        </div>
      </section>

      <section className="worldToolbar">
        <div>
          <span className="sectionEyebrow">Consulta</span>
          <h2>{country.name} - {indicator.name}</h2>
          <p>{indicator.description}</p>
        </div>
        <div className="worldSelectors">
          <CountrySelector countries={WORLD_COUNTRIES} value={countryCode} onChange={setCountryCode} />
          <IndicatorSelector indicators={WORLD_INDICATORS} value={indicatorCode} onChange={setIndicatorCode} />
        </div>
      </section>

      <section className="worldEndpoint">
        <span>Endpoint</span>
        <code>{buildWorldBankEndpoint(countryCode, indicatorCode)}</code>
      </section>

      {loading && <WorldState title="Cargando datos reales" message="Consultando World Bank API y preparando visualizaciones." />}
      {error && !loading && <WorldState title="No se pudieron cargar los datos" message={error} tone="error" />}
      {!loading && !error && countryData.length === 0 && <WorldState title="Sin datos disponibles" message="La API no devolvio valores para esta combinacion." />}

      {!loading && !error && countryData.length > 0 && (
        <>
          <section className="worldTopGrid">
            <WorldKpiCard point={latestPoint} previousPoint={previousPoint} indicator={indicator} />
            <ChartPanel title={`Historico de ${indicator.name}`} eyebrow={country.name} size="wide">
              <WorldLineChart data={countryData} indicator={indicator} />
            </ChartPanel>
          </section>

          <section className="chartsGrid">
            <ChartPanel title="Comparativa Espana, Francia e Italia" eyebrow="Multiserie" size="wide">
              <WorldComparisonChart series={comparisonData} indicator={indicator} />
            </ChartPanel>
            <ChartPanel title="Lectura ejecutiva" eyebrow="Contexto">
              <div className="worldInsight">
                <strong>{latestPoint?.year}</strong>
                <p>El ultimo dato disponible para {country.name} se compara con la serie historica y con los paises de referencia del panel.</p>
                <span>{indicator.description}</span>
              </div>
            </ChartPanel>
          </section>

          <WorldDataTable rows={tableRows} indicator={indicator} />
        </>
      )}
    </>
  );
}

function WorldState({ title, message, tone = 'neutral' }: { title: string; message: string; tone?: 'neutral' | 'error' }) {
  return (
    <section className={`worldState worldState--${tone}`}>
      <strong>{title}</strong>
      <span>{message}</span>
    </section>
  );
}
