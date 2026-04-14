# Business BI Dashboard Showroom

Showroom frontend profesional creado con Vite, React, TypeScript, Apache ECharts y AG Grid Community.

## Ejecutar

```bash
npm install
npm run dev
```

La aplicacion queda disponible en `http://127.0.0.1:5175/`.

## Scripts

```bash
npm run dev
npm run build
npm run preview
npm run lint
```

## Estructura

- `src/components`: componentes reutilizables.
- `src/features/dashboard`: vistas BI, tablas y opciones ECharts.
- `src/layout`: header, navegacion principal y filtros laterales.
- `src/data`: datos mock tipados.
- `src/types`: contratos TypeScript compartidos.
- `src/utils`: formateadores y calculos de negocio.

## Secciones

- Resumen Ejecutivo
- Ventas
- Clientes
- Productos
- Finanzas
- Operaciones
- Geografia
- Rendimiento Comercial
- Tabla Detallada
- Showcase de Graficas
- Indicadores Globales

## API publica

La seccion `Indicadores Globales` usa datos reales del World Bank:

```text
https://api.worldbank.org/v2/country/{country}/indicator/{indicator}?format=json&per_page=80
```

Paises disponibles: `es`, `fr`, `it`.

Indicadores disponibles: `SP.POP.TOTL`, `NY.GDP.MKTP.CD`, `SP.DYN.LE00.IN`, `SL.UEM.TOTL.ZS`.
