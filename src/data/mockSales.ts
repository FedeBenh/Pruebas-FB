import type {
  CustomerSegment,
  LeadStage,
  SalesCategory,
  SalesChannel,
  SalesRecord,
  SalesRegion,
  SalesRep,
  SalesStatus
} from '../types/dashboard';

export const salesRegions: SalesRegion[] = ['Norte', 'Sur', 'Centro', 'Este', 'Oeste'];
export const salesCategories: SalesCategory[] = ['Software', 'Servicios', 'Hardware', 'Consultoria'];
export const salesChannels: SalesChannel[] = ['Directo', 'Partners', 'Marketplace', 'Enterprise'];
export const salesStatuses: SalesStatus[] = ['Facturado', 'Confirmado', 'Pendiente'];
export const salesReps: SalesRep[] = ['Laura Vidal', 'Marcos Rey', 'Clara Soler', 'Diego Rivas', 'Nerea Campos', 'Hugo Marin'];
export const customerSegments: CustomerSegment[] = ['Enterprise', 'Mid Market', 'SMB', 'Publico'];
export const leadStages: LeadStage[] = ['Lead', 'Oportunidad', 'Propuesta', 'Negociacion', 'Ganado'];

const customers = [
  'Iberia Retail Group',
  'Atlas Energia',
  'Nexo Logistics',
  'Aria Foods',
  'Finplus Capital',
  'Costa Salud',
  'Brava Industrial',
  'Nova Telecom',
  'Helios Mobility',
  'Mercurio Travel',
  'Vega Pharma',
  'Orion Facilities',
  'Aster Public Services',
  'Rincon Hotels',
  'Solaria Bank',
  'Boreal Manufacturing',
  'Altamar Insurance',
  'Vector Mobility'
];

const products: Array<{ name: string; family: string; category: SalesCategory; price: number; marginRate: number }> = [
  { name: 'BI Performance Suite', family: 'Analytics Core', category: 'Software', price: 1180, marginRate: 0.62 },
  { name: 'Data Quality Pack', family: 'Analytics Core', category: 'Software', price: 720, marginRate: 0.58 },
  { name: 'Forecast Accelerator', family: 'Planning', category: 'Consultoria', price: 960, marginRate: 0.51 },
  { name: 'Enterprise Enablement', family: 'Planning', category: 'Consultoria', price: 890, marginRate: 0.48 },
  { name: 'Cloud Analytics Support', family: 'Managed Services', category: 'Servicios', price: 540, marginRate: 0.43 },
  { name: 'Managed Reporting Desk', family: 'Managed Services', category: 'Servicios', price: 680, marginRate: 0.46 },
  { name: 'Edge Gateway Pro', family: 'Devices', category: 'Hardware', price: 1350, marginRate: 0.31 },
  { name: 'Secure Data Appliance', family: 'Devices', category: 'Hardware', price: 1580, marginRate: 0.34 },
  { name: 'Commercial Insights Lab', family: 'Advisory', category: 'Consultoria', price: 760, marginRate: 0.53 },
  { name: 'Realtime Metrics Hub', family: 'Analytics Core', category: 'Software', price: 1040, marginRate: 0.6 }
];

export const productFamilies = Array.from(new Set(products.map((product) => product.family)));

const seasonality = [0.84, 0.9, 1.02, 1.08, 1.12, 1.2, 1.04, 0.98, 1.14, 1.22, 1.3, 1.38];
const regionFactor: Record<SalesRegion, number> = { Norte: 1.12, Sur: 0.92, Centro: 1.2, Este: 1.04, Oeste: 0.96 };
const channelFactor: Record<SalesChannel, number> = { Directo: 1.08, Partners: 0.96, Marketplace: 0.88, Enterprise: 1.22 };
const repFactor: Record<SalesRep, number> = {
  'Laura Vidal': 1.16,
  'Marcos Rey': 1.05,
  'Clara Soler': 1.11,
  'Diego Rivas': 0.98,
  'Nerea Campos': 1.08,
  'Hugo Marin': 0.94
};

export const salesRecords: SalesRecord[] = Array.from({ length: 240 }, (_, index) => {
  const monthIndex = Math.floor(index / 20);
  const month = String(monthIndex + 1).padStart(2, '0');
  const day = String(((index * 7 + monthIndex * 3) % 27) + 1).padStart(2, '0');
  const product = products[(index * 3 + monthIndex) % products.length];
  const region = salesRegions[(index + monthIndex) % salesRegions.length];
  const channel = salesChannels[(index * 2 + monthIndex) % salesChannels.length];
  const salesRep = salesReps[(index + monthIndex * 2) % salesReps.length];
  const customerSegment = customerSegments[(index + monthIndex) % customerSegments.length];
  const status = salesStatuses[(index + monthIndex) % salesStatuses.length];
  const leadStage = leadStages[Math.min(leadStages.length - 1, (index + monthIndex * 2) % leadStages.length)];
  const orders = 8 + ((index * 5 + monthIndex * 4) % 62);
  const units = orders * (1 + ((index + monthIndex) % 4));
  const baseSales = product.price * units * seasonality[monthIndex] * regionFactor[region] * channelFactor[channel] * repFactor[salesRep];
  const sales = Math.round(baseSales / 100) * 100;
  const marginRate = product.marginRate + ((index % 7) - 3) * 0.012;
  const margin = Math.round(sales * marginRate);
  const cost = sales - margin;
  const operatingCost = Math.round(sales * (0.12 + ((index + monthIndex) % 6) * 0.011));
  const target = Math.round((sales * (0.88 + ((index + 4) % 8) * 0.035)) / 100) * 100;

  return {
    id: `SO-2025${month}-${String(index + 1).padStart(4, '0')}`,
    date: `2025-${month}-${day}`,
    customer: customers[(index * 5 + monthIndex) % customers.length],
    customerSegment,
    isNewCustomer: (index + monthIndex) % 5 === 0,
    product: product.name,
    category: product.category,
    region,
    channel,
    salesRep,
    sales,
    margin,
    target,
    cost,
    operatingCost,
    units,
    orders,
    conversionRate: 18 + ((index * 7 + monthIndex * 3) % 54),
    deliveryDays: 2 + ((index * 2 + monthIndex) % 12),
    incidents: (index + monthIndex) % 9 === 0 ? 3 : (index + monthIndex) % 5 === 0 ? 1 : 0,
    leadStage,
    status
  };
});
