import { AgGridReact } from 'ag-grid-react';
import type { ColDef, ValueFormatterParams } from 'ag-grid-community';
import { StatusPill } from '../../components/StatusPill';
import type { SalesRecord } from '../../types/dashboard';
import { formatCurrency, formatNumber, formatPercent } from '../../utils/formatters';

interface SalesDataGridProps {
  records: SalesRecord[];
  compact?: boolean;
}

const columnDefs: ColDef<SalesRecord>[] = [
  { field: 'date', headerName: 'Fecha', minWidth: 120, sort: 'desc' },
  { field: 'id', headerName: 'Operacion', minWidth: 150, filter: true },
  { field: 'customer', headerName: 'Cliente', minWidth: 190, filter: true },
  { field: 'customerSegment', headerName: 'Segmento', minWidth: 140, filter: true },
  { field: 'product', headerName: 'Producto', minWidth: 210, filter: true },
  { field: 'category', headerName: 'Categoria', minWidth: 140, filter: true },
  { field: 'region', headerName: 'Region', minWidth: 120, filter: true },
  { field: 'channel', headerName: 'Canal', minWidth: 140, filter: true },
  { field: 'salesRep', headerName: 'Comercial', minWidth: 160, filter: true },
  { field: 'sales', headerName: 'Ventas', minWidth: 140, type: 'rightAligned', valueFormatter: currency },
  { field: 'target', headerName: 'Objetivo', minWidth: 140, type: 'rightAligned', valueFormatter: currency },
  { field: 'margin', headerName: 'Margen', minWidth: 140, type: 'rightAligned', valueFormatter: currency },
  { field: 'operatingCost', headerName: 'Coste op.', minWidth: 140, type: 'rightAligned', valueFormatter: currency },
  {
    headerName: 'Margen %',
    minWidth: 120,
    type: 'rightAligned',
    valueGetter: (params) => ((params.data?.margin ?? 0) / Math.max(params.data?.sales ?? 1, 1)) * 100,
    valueFormatter: percent
  },
  { field: 'orders', headerName: 'Pedidos', minWidth: 120, type: 'rightAligned', valueFormatter: number },
  { field: 'units', headerName: 'Unidades', minWidth: 120, type: 'rightAligned', valueFormatter: number },
  { field: 'conversionRate', headerName: 'Conversion', minWidth: 130, type: 'rightAligned', valueFormatter: percent },
  { field: 'deliveryDays', headerName: 'Entrega', minWidth: 120, type: 'rightAligned', valueFormatter: (params) => `${formatNumber(params.value ?? 0)} dias` },
  { field: 'incidents', headerName: 'Incidencias', minWidth: 130, type: 'rightAligned', valueFormatter: number },
  { field: 'leadStage', headerName: 'Pipeline', minWidth: 140, filter: true },
  { field: 'status', headerName: 'Estado', minWidth: 140, cellRenderer: (params: { value: SalesRecord['status'] }) => <StatusPill status={params.value} /> }
];

const defaultColDef: ColDef<SalesRecord> = {
  sortable: true,
  resizable: true,
  filter: true,
  floatingFilter: true
};

export function SalesDataGrid({ records, compact = false }: SalesDataGridProps) {
  return (
    <section className="dataPanel">
      <div className="dataPanel__header">
        <div>
          <span className="sectionEyebrow">AG Grid Community</span>
          <h2>{compact ? 'Resumen tabular' : 'Tabla detallada de operaciones'}</h2>
        </div>
        <span>{records.length} filas</span>
      </div>
      <div className={`ag-theme-quartz dashboardGrid ${compact ? 'dashboardGrid--compact' : ''}`}>
        <AgGridReact<SalesRecord>
          rowData={compact ? records.slice(0, 12) : records}
          columnDefs={columnDefs}
          defaultColDef={defaultColDef}
          pagination
          paginationPageSize={compact ? 6 : 15}
          paginationPageSizeSelector={compact ? false : [15, 30, 60, 120]}
          animateRows
          rowHeight={48}
          headerHeight={46}
          suppressCellFocus
        />
      </div>
    </section>
  );
}

function currency(params: ValueFormatterParams<SalesRecord, number>) {
  return formatCurrency(params.value ?? 0);
}

function number(params: ValueFormatterParams<SalesRecord, number>) {
  return formatNumber(params.value ?? 0);
}

function percent(params: ValueFormatterParams<SalesRecord, number>) {
  return formatPercent(params.value ?? 0);
}
