'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Target,
  Globe,
  Layers,
  AlertTriangle,
  FileText,
  Loader2,
  ArrowUpRight,
  ArrowDownRight,
  Palette,
  Shirt,
  Users,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from '@/components/charts/recharts-wrapper';

interface ExecutiveData {
  summary: {
    period: string;
    totalTrends: number;
    risingTrends: number;
    decliningTrends: number;
    stableTrends: number;
    avgGrowth: number;
  };
  topPerformers: {
    color: { name: string; hexCode: string; growthRate: number; phase: string } | null;
    fabric: { name: string; growthRate: number; phase: string } | null;
    silhouette: { name: string; growthRate: number; phase: string } | null;
  };
  phaseDistribution: Record<string, number>;
  regionStats: Array<{ name: string; code: string; totalTrends: number; avgGrowth: number }>;
  segmentStats: Array<{ name: string; totalTrends: number; avgGrowth: number; risingCount: number }>;
  narrative: string;
  recommendations: Array<{ title: string; description: string; priority: string; category: string }>;
  recentActivity: {
    alerts: Array<{ id: string; alertName: string; message: string; triggeredAt: string }>;
    reports: Array<{ id: string; name: string; type: string; createdAt: string }>;
  };
  historicalComparison: {
    currentPeriod: string;
    previousPeriod: string;
    trendChange: string;
    growthChange: string;
  };
}

const PHASE_COLORS = {
  Emerging: '#10B981',
  Rising: '#3B82F6',
  Peak: '#8B5CF6',
  Stable: '#F59E0B',
  Declining: '#EF4444',
};

const PRIORITY_COLORS = {
  high: 'bg-red-100 text-red-800',
  medium: 'bg-yellow-100 text-yellow-800',
  low: 'bg-green-100 text-green-800',
};

const CATEGORY_ICONS = {
  color: Palette,
  fabric: Shirt,
  silhouette: Users,
  strategy: Target,
  geography: Globe,
  segment: Layers,
};

export function ExecutiveClient() {
  const [data, setData] = useState<ExecutiveData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/executive');
      const json = await res.json();
      setData(json);
    } catch (error) {
      console.error('Error fetching executive data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-slate-500" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-8 text-slate-500">
        Erro ao carregar dados executivos.
      </div>
    );
  }

  const phaseData = Object.entries(data.phaseDistribution).map(([name, value]) => ({
    name,
    value,
    color: PHASE_COLORS[name as keyof typeof PHASE_COLORS] || '#94A3B8',
  }));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard Executivo</h1>
          <p className="text-slate-600">Visão estratégica do mercado de uniformes profissionais</p>
        </div>
        <Badge variant="outline" className="text-lg px-4 py-2">
          Período: {data.summary.period}
        </Badge>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-5 gap-4">
        <Card className="bg-gradient-to-br from-indigo-500 to-indigo-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-indigo-100 text-sm">Total de Tendências</p>
                <p className="text-3xl font-bold">{data.summary.totalTrends}</p>
              </div>
              <Target className="w-10 h-10 text-indigo-200" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm">Em Ascensão</p>
                <p className="text-3xl font-bold">{data.summary.risingTrends}</p>
                <p className="text-green-200 text-xs">
                  {((data.summary.risingTrends / data.summary.totalTrends) * 100).toFixed(0)}% do total
                </p>
              </div>
              <TrendingUp className="w-10 h-10 text-green-200" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-500 to-red-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-100 text-sm">Em Declínio</p>
                <p className="text-3xl font-bold">{data.summary.decliningTrends}</p>
                <p className="text-red-200 text-xs">
                  {((data.summary.decliningTrends / data.summary.totalTrends) * 100).toFixed(0)}% do total
                </p>
              </div>
              <TrendingDown className="w-10 h-10 text-red-200" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-500 to-amber-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-amber-100 text-sm">Estáveis</p>
                <p className="text-3xl font-bold">{data.summary.stableTrends}</p>
                <p className="text-amber-200 text-xs">
                  {((data.summary.stableTrends / data.summary.totalTrends) * 100).toFixed(0)}% do total
                </p>
              </div>
              <Minus className="w-10 h-10 text-amber-200" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm">Crescimento Médio</p>
                <p className="text-3xl font-bold">{data.summary.avgGrowth.toFixed(1)}%</p>
                <p className="text-purple-200 text-xs flex items-center gap-1">
                  {parseFloat(data.historicalComparison.growthChange) > 0 ? (
                    <><ArrowUpRight className="w-3 h-3" />+{data.historicalComparison.growthChange}% vs anterior</>
                  ) : (
                    <><ArrowDownRight className="w-3 h-3" />{data.historicalComparison.growthChange}% vs anterior</>
                  )}
                </p>
              </div>
              <TrendingUp className="w-10 h-10 text-purple-200" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Narrative */}
      <Card className="bg-slate-900 text-white">
        <CardContent className="py-6">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-indigo-600 rounded-lg">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold mb-2">Resumo Executivo</h3>
              <p className="text-slate-300 leading-relaxed">{data.narrative}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-3 gap-6">
        {/* Top Performers */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Destaques</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.topPerformers.color && (
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                <div
                  className="w-10 h-10 rounded-lg shadow-sm"
                  style={{ backgroundColor: data.topPerformers.color.hexCode }}
                />
                <div className="flex-1">
                  <p className="font-medium">{data.topPerformers.color.name}</p>
                  <p className="text-sm text-slate-500">Cor em destaque</p>
                </div>
                <Badge className="bg-green-100 text-green-800">
                  +{data.topPerformers.color.growthRate.toFixed(1)}%
                </Badge>
              </div>
            )}

            {data.topPerformers.fabric && (
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                  <Shirt className="w-5 h-5 text-amber-600" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">{data.topPerformers.fabric.name}</p>
                  <p className="text-sm text-slate-500">Tecido em destaque</p>
                </div>
                <Badge className="bg-green-100 text-green-800">
                  +{data.topPerformers.fabric.growthRate.toFixed(1)}%
                </Badge>
              </div>
            )}

            {data.topPerformers.silhouette && (
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                  <Users className="w-5 h-5 text-purple-600" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">{data.topPerformers.silhouette.name}</p>
                  <p className="text-sm text-slate-500">Silhueta em destaque</p>
                </div>
                <Badge className="bg-green-100 text-green-800">
                  +{data.topPerformers.silhouette.growthRate.toFixed(1)}%
                </Badge>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Phase Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Distribuição por Fase</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={phaseData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {phaseData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Regional Performance */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Desempenho Regional</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.regionStats} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" unit="%" />
                  <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(value: number) => `${value.toFixed(1)}%`} />
                  <Bar dataKey="avgGrowth" fill="#6366F1" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recomendações Estratégicas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            {data.recommendations.map((rec, index) => {
              const IconComponent = CATEGORY_ICONS[rec.category as keyof typeof CATEGORY_ICONS] || Target;
              return (
                <div key={index} className="flex gap-4 p-4 bg-slate-50 rounded-lg">
                  <div className="p-2 bg-white rounded-lg shadow-sm h-fit">
                    <IconComponent className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium">{rec.title}</h4>
                      <Badge className={PRIORITY_COLORS[rec.priority as keyof typeof PRIORITY_COLORS]}>
                        {rec.priority === 'high' ? 'Alta' : rec.priority === 'medium' ? 'Média' : 'Baixa'}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600">{rec.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Segment Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Análise por Segmento</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.segmentStats}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis yAxisId="left" orientation="left" stroke="#6366F1" />
                <YAxis yAxisId="right" orientation="right" stroke="#10B981" />
                <Tooltip />
                <Legend />
                <Bar yAxisId="left" dataKey="totalTrends" name="Total Tendências" fill="#6366F1" radius={[4, 4, 0, 0]} />
                <Bar yAxisId="right" dataKey="risingCount" name="Em Ascensão" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <div className="grid grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Alertas Recentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data.recentActivity.alerts.length === 0 ? (
              <p className="text-slate-500 text-center py-4">Nenhum alerta recente</p>
            ) : (
              <div className="space-y-3">
                {data.recentActivity.alerts.map((alert) => (
                  <div key={alert.id} className="p-3 bg-amber-50 rounded-lg border border-amber-100">
                    <p className="font-medium text-amber-900">{alert.alertName}</p>
                    <p className="text-sm text-amber-700">{alert.message}</p>
                    <p className="text-xs text-amber-500 mt-1">
                      {new Date(alert.triggeredAt).toLocaleString('pt-BR')}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <FileText className="w-5 h-5 text-indigo-500" />
              Relatórios Recentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data.recentActivity.reports.length === 0 ? (
              <p className="text-slate-500 text-center py-4">Nenhum relatório recente</p>
            ) : (
              <div className="space-y-3">
                {data.recentActivity.reports.map((report) => (
                  <div key={report.id} className="p-3 bg-indigo-50 rounded-lg border border-indigo-100">
                    <p className="font-medium text-indigo-900">{report.name}</p>
                    <p className="text-sm text-indigo-700">Tipo: {report.type}</p>
                    <p className="text-xs text-indigo-500 mt-1">
                      {new Date(report.createdAt).toLocaleString('pt-BR')}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
