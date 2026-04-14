import { AgGridReact } from 'ag-grid-react';
import type { ColDef, ValueFormatterParams } from 'ag-grid-community';
import type { WorldIndicator, WorldTableRow } from '../worldBank.types';
import { formatWorldValue } from '../worldFormatters';

interface WorldDataTableProps {
  rows: WorldTableRow[];
  indicator: WorldIndicator;
}

export function WorldDataTable({ rows, indicator }: WorldDataTableProps) {
  const columnDefs: ColDef<WorldTableRow>[] = [
    { field: 'year', headerName: 'Ano', minWidth: 120, sort: 'desc' },
    { field: 'value', headerName: 'Valor', minWidth: 180, type: 'rightAligned', valueFormatter: (params: ValueFormatterParams<WorldTableRow, number>) => formatWorldValue(params.value ?? 0, indicator.unit) },
    { field: 'country', headerName: 'Pais', minWidth: 160, filter: true },
    { field: 'indicator', headerName: 'Indicador', minWidth: 220, filter: true }
  ];

  return (
    <section className="dataPanel">
      <div className="dataPanel__header">
        <div>
          <span className="sectionEyebrow">AG Grid Community</span>
          <h2>Historico World Bank</h2>
        </div>
        <span>{rows.length} filas</span>
      </div>
      <div className="ag-theme-quartz dashboardGrid dashboardGrid--compact">
        <AgGridReact<WorldTableRow>
          rowData={rows}
          columnDefs={columnDefs}
          defaultColDef={{ sortable: true, resizable: true, filter: true, floatingFilter: true }}
          pagination
          paginationPageSize={10}
          paginationPageSizeSelector={[10, 20, 40]}
          rowHeight={48}
          headerHeight={46}
          animateRows
          suppressCellFocus
        />
      </div>
    </section>
  );
}
