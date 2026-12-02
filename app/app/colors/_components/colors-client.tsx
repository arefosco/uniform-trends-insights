'use client';

import { useState, useEffect } from 'react';
import { Filters } from '@/components/dashboard/filters';
import { ColorGrid } from '@/components/dashboard/color-grid';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Palette, Download, X, Loader2 } from 'lucide-react';
import type { ColorTrend } from '@/lib/types';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  BarChart,
  Bar,
} from 'recharts';

const CHART_COLORS = ['#FF6363', '#FF90BB', '#60B5FF', '#80D8C3', '#FF9149', '#A19AD3', '#72BF78', '#FF9898'];

export function ColorsClient() {
  const [period, setPeriod] = useState('90');
  const [region, setRegion] = useState('all');
  const [segment, setSegment] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<{
    colors: ColorTrend[];
    categories: { id: string; name: string }[];
    regionalData: { region: string; code: string; avgGrowth: number; topColor: string }[];
    timeline: Record<string, string | number>[];
  } | null>(null);
  const [selectedColor, setSelectedColor] = useState<ColorTrend | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ period, region, segment, category: categoryFilter });
        const res = await fetch(`/api/colors?${params.toString()}`);
        const json = await res?.json?.();
        setData(json);
      } catch (err) {
        console.error('Failed to fetch colors:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [period, region, segment, categoryFilter]);

  const handleExport = () => {
    const params = new URLSearchParams({ type: 'colors', region, segment });
    window.open(`/api/export?${params.toString()}`, '_blank');
  };

  const colors = data?.colors ?? [];
  const categories = data?.categories ?? [];
  const regionalData = data?.regionalData ?? [];
  const timeline = data?.timeline ?? [];

  // Get line names for chart
  const lineNames = colors?.slice?.(0, 8)?.map?.((c) => c?.name ?? '') ?? [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Palette className="w-7 h-7 text-pink-500" />
            Tendências de Cores
          </h1>
          <p className="text-slate-500">Análise detalhada de paletas e cores em alta</p>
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
        <div className="flex items-center gap-2 p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
          <span className="text-sm font-medium text-slate-700">Categoria:</span>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-36">
              <SelectValue placeholder="Todas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              {categories?.map?.((cat) => (
                <SelectItem key={cat?.id ?? ''} value={cat?.name ?? ''}>
                  {cat?.name ?? ''}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Color Grid */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Paleta de Cores em Alta</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
            </div>
          ) : (
            <ColorGrid colors={colors} onColorClick={setSelectedColor} />
          )}
        </CardContent>
      </Card>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Timeline Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Evolução Temporal</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
              </div>
            ) : timeline?.length === 0 ? (
              <div className="flex items-center justify-center h-full text-slate-500">
                Nenhum dado disponível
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

        {/* Regional Comparison */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Comparação por Região</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
              </div>
            ) : regionalData?.length === 0 ? (
              <div className="flex items-center justify-center h-full text-slate-500">
                Nenhum dado regional disponível
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={regionalData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                  <XAxis dataKey="region" tickLine={false} tick={{ fontSize: 10 }} />
                  <YAxis tickLine={false} tick={{ fontSize: 10 }} />
                  <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                  <Bar dataKey="avgGrowth" fill="#60B5FF" radius={[4, 4, 0, 0]} name="Crescimento Médio %" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Color Detail Modal */}
      {selectedColor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setSelectedColor(null)}>
          <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl" onClick={(e) => e?.stopPropagation?.()}>
            <div className="flex items-start justify-between mb-4">
              <h3 className="text-xl font-bold text-slate-900">{selectedColor?.name ?? 'Cor'}</h3>
              <Button variant="ghost" size="icon" onClick={() => setSelectedColor(null)}>
                <X className="w-5 h-5" />
              </Button>
            </div>
            <div
              className="h-32 w-full rounded-xl mb-4"
              style={{ backgroundColor: selectedColor?.hexCode ?? '#ccc' }}
            />
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-slate-500">Código Hex</span>
                <span className="font-mono font-medium">{selectedColor?.hexCode ?? ''}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Código RGB</span>
                <span className="font-mono font-medium">{selectedColor?.rgbCode ?? ''}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Crescimento</span>
                <Badge variant={(selectedColor?.growthRate ?? 0) > 0 ? 'success' : 'warning'}>
                  {(selectedColor?.growthRate ?? 0) > 0 ? '+' : ''}{(selectedColor?.growthRate ?? 0)?.toFixed?.(1)}%
                </Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Fase</span>
                <span className="capitalize">{selectedColor?.phase ?? 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Segmento</span>
                <Badge variant="outline">{selectedColor?.segment ?? 'Geral'}</Badge>
              </div>
              <div className="pt-4 border-t">
                <h4 className="font-semibold text-slate-800 mb-2">Aplicações Sugeridas</h4>
                <ul className="text-sm text-slate-600 space-y-1">
                  <li>• Uniformes corporativos</li>
                  <li>• Detalhes e acessórios</li>
                  <li>• Coleções sazonais</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
