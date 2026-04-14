export type SalesCategory = 'Software' | 'Servicios' | 'Hardware' | 'Consultoria';

export type SalesRegion = 'Norte' | 'Sur' | 'Centro' | 'Este' | 'Oeste';

export type SalesChannel = 'Directo' | 'Partners' | 'Marketplace' | 'Enterprise';

export type SalesStatus = 'Facturado' | 'Confirmado' | 'Pendiente';

export type SalesRep = 'Laura Vidal' | 'Marcos Rey' | 'Clara Soler' | 'Diego Rivas' | 'Nerea Campos' | 'Hugo Marin';

export type CustomerSegment = 'Enterprise' | 'Mid Market' | 'SMB' | 'Publico';

export type LeadStage = 'Lead' | 'Oportunidad' | 'Propuesta' | 'Negociacion' | 'Ganado';

export type DashboardSection =
  | 'executive'
  | 'sales'
  | 'customers'
  | 'products'
  | 'finance'
  | 'operations'
  | 'geography'
  | 'commercial'
  | 'detail'
  | 'showcase'
  | 'globalIndicators';

export interface SalesRecord {
  id: string;
  date: string;
  customer: string;
  customerSegment: CustomerSegment;
  isNewCustomer: boolean;
  product: string;
  category: SalesCategory;
  region: SalesRegion;
  channel: SalesChannel;
  salesRep: SalesRep;
  sales: number;
  margin: number;
  target: number;
  cost: number;
  operatingCost: number;
  units: number;
  orders: number;
  conversionRate: number;
  deliveryDays: number;
  incidents: number;
  leadStage: LeadStage;
  status: SalesStatus;
}

export interface DashboardFilters {
  region: SalesRegion | 'all';
  category: SalesCategory | 'all';
  channel: SalesChannel | 'all';
  salesRep: SalesRep | 'all';
  status: SalesStatus | 'all';
  startDate: string;
  endDate: string;
}

export interface KpiMetric {
  id: string;
  label: string;
  value: string;
  helper: string;
  delta: string;
  tone: 'teal' | 'green' | 'amber' | 'steel' | 'red' | 'slate';
  trend?: 'up' | 'down' | 'flat';
}

export interface ChartPoint {
  label: string;
  value: number;
  secondaryValue?: number;
  thirdValue?: number;
}

export interface NavigationItem {
  id: DashboardSection;
  label: string;
  icon: string;
  description: string;
}
