import type { DashboardFilters, SalesCategory, SalesChannel, SalesRegion, SalesRep, SalesStatus } from '../types/dashboard';

interface SidebarFiltersProps {
  filters: DashboardFilters;
  collapsed: boolean;
  regions: SalesRegion[];
  categories: SalesCategory[];
  channels: SalesChannel[];
  salesReps: SalesRep[];
  statuses: SalesStatus[];
  onChange: (filters: DashboardFilters) => void;
  onReset: () => void;
}

export function SidebarFilters({
  filters,
  collapsed,
  regions,
  categories,
  channels,
  salesReps,
  statuses,
  onChange,
  onReset
}: SidebarFiltersProps) {
  const updateFilter = <K extends keyof DashboardFilters>(key: K, value: DashboardFilters[K]) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <aside className={`filterSidebar ${collapsed ? 'filterSidebar--collapsed' : ''}`} aria-label="Filtros del dashboard">
      <div className="filterSidebar__header">
        <span className="sectionEyebrow">Filtros</span>
        {!collapsed && <strong>Segmentacion</strong>}
      </div>

      {!collapsed && (
        <div className="filterForm">
          <label>
            Region
            <select value={filters.region} onChange={(event) => updateFilter('region', event.target.value as DashboardFilters['region'])}>
              <option value="all">Todas</option>
              {regions.map((region) => (
                <option value={region} key={region}>
                  {region}
                </option>
              ))}
            </select>
          </label>

          <label>
            Categoria
            <select value={filters.category} onChange={(event) => updateFilter('category', event.target.value as DashboardFilters['category'])}>
              <option value="all">Todas</option>
              {categories.map((category) => (
                <option value={category} key={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <label>
            Canal
            <select value={filters.channel} onChange={(event) => updateFilter('channel', event.target.value as DashboardFilters['channel'])}>
              <option value="all">Todos</option>
              {channels.map((channel) => (
                <option value={channel} key={channel}>
                  {channel}
                </option>
              ))}
            </select>
          </label>

          <label>
            Comercial
            <select value={filters.salesRep} onChange={(event) => updateFilter('salesRep', event.target.value as DashboardFilters['salesRep'])}>
              <option value="all">Todos</option>
              {salesReps.map((salesRep) => (
                <option value={salesRep} key={salesRep}>
                  {salesRep}
                </option>
              ))}
            </select>
          </label>

          <label>
            Estado
            <select value={filters.status} onChange={(event) => updateFilter('status', event.target.value as DashboardFilters['status'])}>
              <option value="all">Todos</option>
              {statuses.map((status) => (
                <option value={status} key={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>

          <label>
            Desde
            <input type="date" value={filters.startDate} onChange={(event) => updateFilter('startDate', event.target.value)} />
          </label>

          <label>
            Hasta
            <input type="date" value={filters.endDate} onChange={(event) => updateFilter('endDate', event.target.value)} />
          </label>

          <button className="resetButton" type="button" onClick={onReset}>
            Limpiar filtros
          </button>
        </div>
      )}
    </aside>
  );
}
