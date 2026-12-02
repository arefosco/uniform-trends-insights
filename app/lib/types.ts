export interface Region {
  id: string;
  name: string;
  code: string;
}

export interface ColorTrend {
  id: string;
  name: string;
  hexCode: string;
  rgbCode: string;
  growthRate: number;
  magnitude: number;
  phase: string;
  regionId: string;
  categoryId: string;
  segment: string;
  category?: { name: string };
  region?: { name: string; code: string };
  dataPoints?: ColorDataPoint[];
}

export interface ColorDataPoint {
  id: string;
  colorTrendId: string;
  date: string;
  value: number;
}

export interface FabricTrend {
  id: string;
  name: string;
  growthRate: number;
  magnitude: number;
  phase: string;
  regionId: string;
  categoryId: string;
  segment: string;
  sustainability: number;
  durability: number;
  comfort: number;
  innovation: number;
  description?: string;
  category?: { name: string };
  region?: { name: string; code: string };
  dataPoints?: FabricDataPoint[];
}

export interface FabricDataPoint {
  id: string;
  fabricTrendId: string;
  date: string;
  value: number;
}

export interface Insight {
  id: string;
  title: string;
  description: string;
  type: string;
  priority: number;
  createdAt: string;
}

export interface DashboardSummary {
  topColors: ColorTrend[];
  topFabrics: FabricTrend[];
  insights: Insight[];
  colorTrends: { date: string; value: number }[];
  fabricTrends: { date: string; value: number }[];
}

export interface FilterState {
  period: '30' | '60' | '90' | '365';
  region: string;
  segment: string;
}
