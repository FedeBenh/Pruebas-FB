import { useMemo, useState } from 'react';
import { salesCategories, salesChannels, salesRecords, salesRegions, salesReps, salesStatuses } from '../../data/mockSales';
import { AppLayout } from '../../layout/AppLayout';
import { Header } from '../../layout/Header';
import { NavigationSidebar } from '../../layout/NavigationSidebar';
import { SidebarFilters } from '../../layout/SidebarFilters';
import type { DashboardFilters, DashboardSection, NavigationItem } from '../../types/dashboard';
import { buildExecutiveKpis, filterSalesRecords } from '../../utils/dashboardCalculations';
import { DashboardViews } from './DashboardViews';

const navigationItems: NavigationItem[] = [
  { id: 'executive', label: 'Resumen Ejecutivo', icon: 'EX', description: 'KPIs globales' },
  { id: 'sales', label: 'Ventas', icon: 'VT', description: 'Ingresos y objetivo' },
  { id: 'customers', label: 'Clientes', icon: 'CL', description: 'Segmentos y pipeline' },
  { id: 'products', label: 'Productos', icon: 'PR', description: 'Portfolio y margen' },
  { id: 'finance', label: 'Finanzas', icon: 'FN', description: 'Costes y beneficio' },
  { id: 'operations', label: 'Operaciones', icon: 'OP', description: 'SLA e incidencias' },
  { id: 'geography', label: 'Geografia', icon: 'GE', description: 'Territorios' },
  { id: 'commercial', label: 'Rendimiento Comercial', icon: 'RC', description: 'Equipos y conversion' },
  { id: 'detail', label: 'Tabla Detallada', icon: 'TD', description: 'AG Grid avanzado' },
  { id: 'showcase', label: 'Showcase de Graficas', icon: 'SG', description: 'Catalogo ECharts' },
  { id: 'globalIndicators', label: 'Indicadores Globales', icon: 'IG', description: 'World Bank API' }
];

const initialFilters: DashboardFilters = {
  region: 'all',
  category: 'all',
  channel: 'all',
  salesRep: 'all',
  status: 'all',
  startDate: '2025-01-01',
  endDate: '2025-12-31'
};

export function DashboardPage() {
  const [filters, setFilters] = useState<DashboardFilters>(initialFilters);
  const [activeSection, setActiveSection] = useState<DashboardSection>('executive');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const filteredRecords = useMemo(() => filterSalesRecords(salesRecords, filters), [filters]);
  const kpis = useMemo(() => buildExecutiveKpis(filteredRecords), [filteredRecords]);
  const activeItem = navigationItems.find((item) => item.id === activeSection) ?? navigationItems[0];

  return (
    <AppLayout
      sidebarCollapsed={sidebarCollapsed}
      header={
        <Header
          title={activeItem.label}
          subtitle="Business Intelligence Showroom"
          recordsCount={filteredRecords.length}
          lastUpdated="14 abr 2026"
          onToggleSidebar={() => setSidebarCollapsed((current) => !current)}
        />
      }
      navigation={<NavigationSidebar items={navigationItems} activeSection={activeSection} onChange={setActiveSection} />}
      sidebar={
        <SidebarFilters
          collapsed={sidebarCollapsed}
          filters={filters}
          regions={salesRegions}
          categories={salesCategories}
          channels={salesChannels}
          salesReps={salesReps}
          statuses={salesStatuses}
          onChange={setFilters}
          onReset={() => setFilters(initialFilters)}
        />
      }
    >
      <DashboardViews section={activeSection} records={filteredRecords} kpis={kpis} />
    </AppLayout>
  );
}
