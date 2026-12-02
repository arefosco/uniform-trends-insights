'use client';

import { useState, useEffect } from 'react';
import { Filters } from '@/components/dashboard/filters';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Layers,
  Download,
  Loader2,
  TrendingUp,
  TrendingDown,
  Leaf,
  Sparkles,
  Shield,
  Heart,
} from 'lucide-react';
import type { FabricTrend } from '@/lib/types';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const CHART_COLORS = ['#60B5FF', '#FF9149', '#FF90BB', '#80D8C3', '#A19AD3', '#72BF78'];

export function FabricsClient() {
  const [period, setPeriod] = useState('90');
  const [region, setRegion] = useState('all');
  const [segment, setSegment] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [characteristic, setCharacteristic] = useState('all');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<{
    fabrics: FabricTrend[];
    categories: { id: string; name: string }[];
    categoryDistribution: { name: string; value: number }[];
    timeline: Record<string, string | number>[];
    sustainableFabrics: FabricTrend[];
    innovativeFabrics: FabricTrend[];
  } | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          period,
          region,
          segment,
          category: categoryFilter,
          characteristic,
        });
        const res = await fetch(`/api/fabrics?${params.toString()}`);
        const json = await res?.json?.();
        setData(json);
      } catch (err) {
        console.error('Failed to fetch fabrics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [period, region, segment, categoryFilter, characteristic]);

  const handleExport = () => {
    const params = new URLSearchParams({ type: 'fabrics', region, segment });
    window.open(`/api/export?${params.toString()}`, '_blank');
  };

  const fabrics = data?.fabrics ?? [];
  const categories = data?.categories ?? [];
  const categoryDistribution = data?.categoryDistribution ?? [];
  const timeline = data?.timeline ?? [];
  const sustainableFabrics = data?.sustainableFabrics ?? [];
  const innovativeFabrics = data?.innovativeFabrics ?? [];

  const lineNames = fabrics?.slice?.(0, 5)?.map?.((f) => f?.name ?? '') ?? [];

  const getAttributeIcon = (type: string) => {
    switch (type) {
      case 'sustainability':
        return <Leaf className="w-4 h-4 text-emerald-500" />;
      case 'durability':
        return <Shield className="w-4 h-4 text-blue-500" />;
      case 'comfort':
        return <Heart className="w-4 h-4 text-pink-500" />;
      case 'innovation':
        return <Sparkles className="w-4 h-4 text-purple-500" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-7 h-7 text-blue-500" />
            Tendências de Tecidos
          </h1>
          <p className="text-slate-500">Análise de materiais e texturas em alta</p>
        </div>
        <Button onClick={handleExport} className="gap-2">
          <Download className="w-4 h-4" />
          Exportar CSV
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <div className="flex-1">
          <Filters
            period={period}
            region={region}
            segment={segment}
            onPeriodChange={setPeriod}
            onRegionChange={setRegion}
            onSegmentChange={setSegment}
          />
        </div>
        <div className="flex items-center gap-4 p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-slate-700">Tipo:</span>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Todos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                {categories?.map?.((cat) => (
                  <SelectItem key={cat?.id ?? ''} value={cat?.name ?? ''}>
                    {cat?.name ?? ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-slate-700">Característica:</span>
            <Select value={characteristic} onValueChange={setCharacteristic}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Todas" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                <SelectItem value="sustainability">Sustentável</SelectItem>
                <SelectItem value="durability">Durável</SelectItem>
                <SelectItem value="comfort">Confortável</SelectItem>
                <SelectItem value="innovation">Inovador</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Fabric List + Pie Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Fabric List */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Tecidos em Tendência</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
              </div>
            ) : fabrics?.length === 0 ? (
              <div className="text-center py-12 text-slate-500">
                Nenhum tecido encontrado para os filtros selecionados
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                {fabrics?.map?.((fabric) => (
                  <div
                    key={fabric?.id ?? ''}
                    className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors"
                  >
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center">
                      <Layers className="w-6 h-6 text-slate-600" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-slate-800">{fabric?.name ?? 'Tecido'}</h4>
                        <Badge variant="outline" className="text-xs">
                          {fabric?.category?.name ?? 'Categoria'}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 mt-1">
                        <div className="flex items-center gap-1" title="Sustentabilidade">
                          {getAttributeIcon('sustainability')}
                          <span className="text-xs text-slate-500">{fabric?.sustainability ?? 0}/10</span>
                        </div>
                        <div className="flex items-center gap-1" title="Durabilidade">
                          {getAttributeIcon('durability')}
                          <span className="text-xs text-slate-500">{fabric?.durability ?? 0}/10</span>
                        </div>
                        <div className="flex items-center gap-1" title="Conforto">
                          {getAttributeIcon('comfort')}
                          <span className="text-xs text-slate-500">{fabric?.comfort ?? 0}/10</span>
                        </div>
                        <div className="flex items-center gap-1" title="Inovação">
                          {getAttributeIcon('innovation')}
                          <span className="text-xs text-slate-500">{fabric?.innovation ?? 0}/10</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      {(fabric?.growthRate ?? 0) > 0 ? (
                        <Badge variant="success" className="flex items-center gap-1">
                          <TrendingUp className="w-3 h-3" />
                          +{(fabric?.growthRate ?? 0)?.toFixed?.(1)}%
                        </Badge>
                      ) : (
                        <Badge variant="warning" className="flex items-center gap-1">
                          <TrendingDown className="w-3 h-3" />
                          {(fabric?.growthRate ?? 0)?.toFixed?.(1)}%
                        </Badge>
                      )}
                      <p className="text-xs text-slate-500 mt-1 capitalize">{fabric?.phase ?? 'N/A'}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Distribuição por Tipo</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
              </div>
            ) : categoryDistribution?.length === 0 ? (
              <div className="flex items-center justify-center h-full text-slate-500">
                Nenhum dado disponível
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percent }) => `${name ?? ''} ${((percent ?? 0) * 100)?.toFixed?.(0)}%`}
                    labelLine={false}
                  >
                    {categoryDistribution?.map?.((_, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS?.[index % CHART_COLORS?.length] ?? '#60B5FF'} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Timeline Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Evolução dos Principais Tecidos</CardTitle>
        </CardHeader>
        <CardContent className="h-80">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
            </div>
          ) : timeline?.length === 0 ? (
            <div className="flex items-center justify-center h-full text-slate-500">
              Nenhum dado de evolução disponível
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={timeline} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                <XAxis dataKey="date" tickLine={false} tick={{ fontSize: 10 }} />
                <YAxis tickLine={false} tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                <Legend verticalAlign="top" wrapperStyle={{ fontSize: 11 }} />
                {lineNames?.map?.((name, i) => (
                  <Line
                    key={name}
                    type="monotone"
                    dataKey={name}
                    stroke={CHART_COLORS?.[i % CHART_COLORS?.length] ?? '#60B5FF'}
                    strokeWidth={2}
                    dot={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Sustainability & Innovation Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sustainable Fabrics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Leaf className="w-5 h-5 text-emerald-500" />
              Tecidos Sustentáveis
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
              </div>
            ) : sustainableFabrics?.length === 0 ? (
              <p className="text-center text-slate-500 py-8">Nenhum tecido sustentável encontrado</p>
            ) : (
              <div className="space-y-3">
                {sustainableFabrics?.slice?.(0, 4)?.map?.((fabric) => (
                  <div key={fabric?.id ?? ''} className="flex items-center gap-3 p-3 rounded-lg bg-emerald-50">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                      <Leaf className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-slate-800">{fabric?.name ?? 'Tecido'}</p>
                      <p className="text-xs text-slate-500">Sustentabilidade: {fabric?.sustainability ?? 0}/10</p>
                    </div>
                    <Badge variant="success">+{(fabric?.growthRate ?? 0)?.toFixed?.(1)}%</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Innovative Fabrics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Sparkles className="w-5 h-5 text-purple-500" />
              Tecidos Inovadores
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
              </div>
            ) : innovativeFabrics?.length === 0 ? (
              <p className="text-center text-slate-500 py-8">Nenhum tecido inovador encontrado</p>
            ) : (
              <div className="space-y-3">
                {innovativeFabrics?.slice?.(0, 4)?.map?.((fabric) => (
                  <div key={fabric?.id ?? ''} className="flex items-center gap-3 p-3 rounded-lg bg-purple-50">
                    <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                      <Sparkles className="w-4 h-4 text-purple-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-slate-800">{fabric?.name ?? 'Tecido'}</p>
                      <p className="text-xs text-slate-500">Inovação: {fabric?.innovation ?? 0}/10</p>
                    </div>
                    <Badge variant="default">+{(fabric?.growthRate ?? 0)?.toFixed?.(1)}%</Badge>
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
