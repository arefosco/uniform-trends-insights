'use client';

import { useState, useEffect } from 'react';
import { Filters } from '@/components/dashboard/filters';
import { KpiCard } from '@/components/dashboard/kpi-card';
import { TrendChart } from '@/components/dashboard/trend-chart';
import { InsightCard } from '@/components/dashboard/insight-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Palette, Layers, TrendingUp, Sparkles, Loader2 } from 'lucide-react';
import type { DashboardSummary, ColorTrend, FabricTrend } from '@/lib/types';

export function DashboardClient() {
  const [period, setPeriod] = useState('90');
  const [region, setRegion] = useState('all');
  const [segment, setSegment] = useState('all');
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          period,
          region,
          segment,
        });
        const res = await fetch(`/api/dashboard?${params.toString()}`);
        const json = await res?.json?.();
        setData(json);
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [period, region, segment]);

  const topColors = data?.topColors ?? [];
  const topFabrics = data?.topFabrics ?? [];
  const insights = data?.insights ?? [];

  // Build chart data
  const chartData = (data?.colorTrends ?? [])?.map?.((item, index) => ({
    date: item?.date ?? '',
    cores: item?.value ?? 0,
    tecidos: data?.fabricTrends?.[index]?.value ?? 0,
  }));

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard Principal</h1>
        <p className="text-slate-500">Visão geral das tendências de moda para uniformes profissionais</p>
      </div>

      {/* Filters */}
      <Filters
        period={period}
        region={region}
        segment={segment}
        onPeriodChange={setPeriod}
        onRegionChange={setRegion}
        onSegmentChange={setSegment}
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Cores em Alta"
          value={topColors?.length ?? 0}
          change={topColors?.[0]?.growthRate ?? 0}
          icon={Palette}
          iconColor="text-pink-500"
          description={`Destaque: ${topColors?.[0]?.name ?? 'N/A'}`}
        />
        <KpiCard
          title="Tecidos em Tendência"
          value={topFabrics?.length ?? 0}
          change={topFabrics?.[0]?.growthRate ?? 0}
          icon={Layers}
          iconColor="text-blue-500"
          description={`Destaque: ${topFabrics?.[0]?.name ?? 'N/A'}`}
        />
        <KpiCard
          title="Crescimento Médio"
          value={`${((topColors?.reduce?.((sum: number, c: ColorTrend) => sum + (c?.growthRate ?? 0), 0) ?? 0) / (topColors?.length || 1))?.toFixed?.(1) ?? '0'}%`}
          change={8.5}
          icon={TrendingUp}
          iconColor="text-emerald-500"
          description="Média das top 5 cores"
        />
        <KpiCard
          title="Insights Ativos"
          value={insights?.length ?? 0}
          icon={Sparkles}
          iconColor="text-purple-500"
          description="Oportunidades identificadas"
        />
      </div>

      {/* Main Chart */}
      <TrendChart
        title="Evolução de Tendências"
        data={chartData}
        lines={[
          { key: 'cores', color: '#FF90BB', name: 'Cores' },
          { key: 'tecidos', color: '#60B5FF', name: 'Tecidos' },
        ]}
        loading={loading}
      />

      {/* Two Columns: Top Items + Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Colors */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Palette className="w-5 h-5 text-pink-500" />
              Top 5 Cores em Alta
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
              </div>
            ) : (
              <div className="space-y-3">
                {topColors?.map?.((color: ColorTrend, index: number) => (
                  <div
                    key={color?.id ?? index}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <div
                      className="w-10 h-10 rounded-lg shadow-sm border border-slate-200"
                      style={{ backgroundColor: color?.hexCode ?? '#ccc' }}
                    />
                    <div className="flex-1">
                      <p className="font-medium text-slate-800">{color?.name ?? 'Cor'}</p>
                      <p className="text-xs text-slate-500 font-mono">{color?.hexCode ?? ''}</p>
                    </div>
                    <Badge variant={(color?.growthRate ?? 0) > 0 ? 'success' : 'warning'}>
                      {(color?.growthRate ?? 0) > 0 ? '+' : ''}{(color?.growthRate ?? 0)?.toFixed?.(1)}%
                    </Badge>
                  </div>
                ))}
                {topColors?.length === 0 && (
                  <p className="text-center text-slate-500 py-4">Nenhuma cor encontrada</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Fabrics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Layers className="w-5 h-5 text-blue-500" />
              Top 5 Tecidos em Tendência
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
              </div>
            ) : (
              <div className="space-y-3">
                {topFabrics?.map?.((fabric: FabricTrend, index: number) => (
                  <div
                    key={fabric?.id ?? index}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
                      <Layers className="w-5 h-5 text-slate-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-slate-800">{fabric?.name ?? 'Tecido'}</p>
                      <p className="text-xs text-slate-500">{fabric?.category?.name ?? 'Categoria'}</p>
                    </div>
                    <Badge variant={(fabric?.growthRate ?? 0) > 0 ? 'success' : 'warning'}>
                      {(fabric?.growthRate ?? 0) > 0 ? '+' : ''}{(fabric?.growthRate ?? 0)?.toFixed?.(1)}%
                    </Badge>
                  </div>
                ))}
                {topFabrics?.length === 0 && (
                  <p className="text-center text-slate-500 py-4">Nenhum tecido encontrado</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Insights Section */}
      <div>
        <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-500" />
          Destaques da Semana
        </h2>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {insights?.map?.((insight) => (
              <InsightCard key={insight?.id ?? ''} insight={insight} />
            ))}
            {insights?.length === 0 && (
              <p className="text-slate-500 col-span-full text-center py-8">Nenhum insight disponível</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
