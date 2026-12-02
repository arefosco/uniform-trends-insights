'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ScatterChart, Scatter, ZAxis, Cell, ReferenceLine } from '@/components/charts/recharts-wrapper';
import { GitCompare, Plus, X, Download, TrendingUp, TrendingDown, Target, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

interface TrendItem {
  id: string;
  name: string;
  type: string;
  hexCode?: string;
  growthRate: number;
  magnitude: number;
  phase: string;
  category: string;
  region: string;
  historicalData: { date: string; value: number }[];
}

interface Recommendation {
  name: string;
  recommendation: string;
  quadrant: string;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

const quadrantColors: Record<string, string> = {
  stars: '#10b981',
  question_marks: '#f59e0b',
  cash_cows: '#3b82f6',
  dogs: '#ef4444'
};

const quadrantLabels: Record<string, string> = {
  stars: 'Investir Agora',
  question_marks: 'Monitorar de Perto',
  cash_cows: 'Manter Portfólio',
  dogs: 'Avaliar Descontinuação'
};

export default function ComparePage() {
  const [availableItems, setAvailableItems] = useState<{ colors: TrendItem[]; fabrics: TrendItem[]; silhouettes: TrendItem[] }>({
    colors: [],
    fabrics: [],
    silhouettes: []
  });
  const [selectedItems, setSelectedItems] = useState<{ type: string; id: string }[]>([]);
  const [comparisonData, setComparisonData] = useState<TrendItem[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [comparing, setComparing] = useState(false);
  const [activeTab, setActiveTab] = useState('timeline');

  useEffect(() => {
    fetchAvailableItems();
  }, []);

  const fetchAvailableItems = async () => {
    try {
      const [colorsRes, fabricsRes, silhouettesRes] = await Promise.all([
        fetch('/api/colors'),
        fetch('/api/fabrics'),
        fetch('/api/silhouettes')
      ]);

      const colorsData = await colorsRes.json();
      const fabricsData = await fabricsRes.json();
      const silhouettesData = await silhouettesRes.json();

      setAvailableItems({
        colors: (colorsData.colors || []).map((c: Record<string, unknown>) => ({ ...c, type: 'color' })),
        fabrics: (fabricsData.fabrics || []).map((f: Record<string, unknown>) => ({ ...f, type: 'fabric' })),
        silhouettes: (silhouettesData.silhouettes || []).map((s: Record<string, unknown>) => ({ ...s, type: 'silhouette' }))
      });
    } catch (error) {
      console.error('Error fetching items:', error);
    } finally {
      setLoading(false);
    }
  };

  const addItem = (type: string, id: string) => {
    if (selectedItems.length >= 4) return;
    if (selectedItems.some(i => i.type === type && i.id === id)) return;
    setSelectedItems(prev => [...prev, { type, id }]);
  };

  const removeItem = (type: string, id: string) => {
    setSelectedItems(prev => prev.filter(i => !(i.type === type && i.id === id)));
  };

  const compare = async () => {
    if (selectedItems.length < 2) return;
    setComparing(true);
    try {
      const res = await fetch('/api/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: selectedItems })
      });
      const data = await res.json();
      setComparisonData(data.comparison || []);
      setRecommendations(data.recommendations || []);
    } catch (error) {
      console.error('Error comparing:', error);
    } finally {
      setComparing(false);
    }
  };

  const exportCSV = () => {
    if (comparisonData.length === 0) return;
    
    const headers = ['Nome', 'Tipo', 'Taxa de Crescimento (%)', 'Magnitude', 'Fase', 'Categoria', 'Região', 'Recomendação'];
    const rows = comparisonData.map(item => {
      const rec = recommendations.find(r => r.name === item.name);
      return [
        item.name,
        item.type,
        item.growthRate,
        item.magnitude,
        item.phase,
        item.category,
        item.region,
        rec ? quadrantLabels[rec.quadrant] : ''
      ].join(',');
    });
    
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'comparacao_tendencias.csv';
    a.click();
  };

  const getSelectedItemDetails = (type: string, id: string) => {
    if (type === 'color') return availableItems.colors.find(c => c.id === id);
    if (type === 'fabric') return availableItems.fabrics.find(f => f.id === id);
    if (type === 'silhouette') return availableItems.silhouettes.find(s => s.id === id);
    return null;
  };

  const matrixData = comparisonData.map(item => ({
    name: item.name,
    x: item.magnitude,
    y: item.growthRate,
    type: item.type,
    quadrant: recommendations.find(r => r.name === item.name)?.quadrant || 'dogs'
  }));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Análise Comparativa</h1>
          <p className="text-gray-500 mt-1">Compare tendências e visualize a matriz de decisão</p>
        </div>
        <GitCompare className="h-10 w-10 text-primary" />
      </div>

      {/* Item Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Selecionar Itens para Comparação (2-4 itens)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 mb-4">
            <Select onValueChange={(value) => {
              const [type, id] = value.split('::');
              addItem(type, id);
            }}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="Adicionar Cor" />
              </SelectTrigger>
              <SelectContent>
                {availableItems.colors.slice(0, 20).map((color) => (
                  <SelectItem key={color.id} value={`color::${color.id}`}>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded" style={{ backgroundColor: color.hexCode }} />
                      {color.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select onValueChange={(value) => {
              const [type, id] = value.split('::');
              addItem(type, id);
            }}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="Adicionar Tecido" />
              </SelectTrigger>
              <SelectContent>
                {availableItems.fabrics.slice(0, 20).map((fabric) => (
                  <SelectItem key={fabric.id} value={`fabric::${fabric.id}`}>
                    {fabric.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select onValueChange={(value) => {
              const [type, id] = value.split('::');
              addItem(type, id);
            }}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="Adicionar Silhueta" />
              </SelectTrigger>
              <SelectContent>
                {availableItems.silhouettes.slice(0, 20).map((sil) => (
                  <SelectItem key={sil.id} value={`silhouette::${sil.id}`}>
                    {sil.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Selected Items */}
          <div className="flex flex-wrap gap-2 mb-4">
            {selectedItems.map((item, idx) => {
              const details = getSelectedItemDetails(item.type, item.id);
              return (
                <Badge key={`${item.type}-${item.id}`} variant="secondary" className="px-3 py-1 text-sm">
                  <div className="flex items-center gap-2">
                    {item.type === 'color' && details?.hexCode && (
                      <div className="w-3 h-3 rounded" style={{ backgroundColor: details.hexCode }} />
                    )}
                    <span style={{ color: COLORS[idx] }}>●</span>
                    {details?.name || 'Item'}
                    <button onClick={() => removeItem(item.type, item.id)} className="ml-1 hover:text-red-500">
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                </Badge>
              );
            })}
          </div>

          <div className="flex gap-2">
            <Button onClick={compare} disabled={selectedItems.length < 2 || comparing}>
              {comparing ? 'Comparando...' : 'Comparar'}
            </Button>
            {comparisonData.length > 0 && (
              <Button variant="outline" onClick={exportCSV}>
                <Download className="h-4 w-4 mr-2" /> Exportar CSV
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Comparison Results */}
      {comparisonData.length > 0 && (
        <>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="timeline">Evolução Temporal</TabsTrigger>
              <TabsTrigger value="matrix">Matriz de Decisão</TabsTrigger>
              <TabsTrigger value="table">Tabela Comparativa</TabsTrigger>
            </TabsList>

            <TabsContent value="timeline">
              <Card>
                <CardHeader>
                  <CardTitle>Evolução Temporal</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis
                          dataKey="date"
                          type="category"
                          allowDuplicatedCategory={false}
                          tick={{ fontSize: 11 }}
                          tickFormatter={(value) => {
                            const date = new Date(value);
                            return date.toLocaleDateString('pt-BR', { month: 'short' });
                          }}
                        />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip
                          labelFormatter={(value) => new Date(value).toLocaleDateString('pt-BR')}
                        />
                        <Legend />
                        {comparisonData.map((item, idx) => (
                          <Line
                            key={item.id}
                            data={item.historicalData}
                            type="monotone"
                            dataKey="value"
                            name={item.name}
                            stroke={COLORS[idx]}
                            strokeWidth={2}
                            dot={{ r: 3 }}
                          />
                        ))}
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="matrix">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Matriz de Decisão (Quadrante Mágico)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-96">
                    <ResponsiveContainer width="100%" height="100%">
                      <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis
                          type="number"
                          dataKey="x"
                          name="Popularidade"
                          domain={[0, 100]}
                          tick={{ fontSize: 11 }}
                          label={{ value: 'Popularidade (Magnitude)', position: 'bottom', offset: 0 }}
                        />
                        <YAxis
                          type="number"
                          dataKey="y"
                          name="Crescimento"
                          domain={[-20, 40]}
                          tick={{ fontSize: 11 }}
                          label={{ value: 'Taxa de Crescimento (%)', angle: -90, position: 'insideLeft' }}
                        />
                        <ZAxis range={[100, 400]} />
                        <Tooltip
                          content={({ payload }) => {
                            if (!payload || payload.length === 0) return null;
                            const data = payload[0].payload;
                            return (
                              <div className="bg-white p-3 rounded-lg shadow-lg border">
                                <p className="font-medium">{data.name}</p>
                                <p className="text-sm text-gray-500">Popularidade: {data.x.toFixed(1)}</p>
                                <p className="text-sm text-gray-500">Crescimento: {data.y.toFixed(1)}%</p>
                                <p className="text-sm font-medium" style={{ color: quadrantColors[data.quadrant] }}>
                                  {quadrantLabels[data.quadrant]}
                                </p>
                              </div>
                            );
                          }}
                        />
                        <ReferenceLine y={15} stroke="#ccc" strokeDasharray="3 3" />
                        <ReferenceLine x={50} stroke="#ccc" strokeDasharray="3 3" />
                        <Scatter name="Tendências" data={matrixData}>
                          {matrixData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={quadrantColors[entry.quadrant]} />
                          ))}
                        </Scatter>
                      </ScatterChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Legend */}
                  <div className="flex flex-wrap justify-center gap-4 mt-4">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded" style={{ backgroundColor: quadrantColors.stars }} />
                      <span className="text-sm">Investir Agora</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded" style={{ backgroundColor: quadrantColors.question_marks }} />
                      <span className="text-sm">Monitorar de Perto</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded" style={{ backgroundColor: quadrantColors.cash_cows }} />
                      <span className="text-sm">Manter Portfólio</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded" style={{ backgroundColor: quadrantColors.dogs }} />
                      <span className="text-sm">Avaliar Descontinuação</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="table">
              <Card>
                <CardHeader>
                  <CardTitle>Tabela Comparativa</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-3 px-4">Nome</th>
                          <th className="text-left py-3 px-4">Tipo</th>
                          <th className="text-right py-3 px-4">Crescimento</th>
                          <th className="text-right py-3 px-4">Popularidade</th>
                          <th className="text-left py-3 px-4">Fase</th>
                          <th className="text-left py-3 px-4">Região</th>
                          <th className="text-left py-3 px-4">Recomendação</th>
                        </tr>
                      </thead>
                      <tbody>
                        {comparisonData.map((item, idx) => {
                          const rec = recommendations.find(r => r.name === item.name);
                          return (
                            <tr key={item.id} className="border-b hover:bg-gray-50">
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-2">
                                  <span style={{ color: COLORS[idx] }}>●</span>
                                  {item.type === 'color' && item.hexCode && (
                                    <div className="w-4 h-4 rounded" style={{ backgroundColor: item.hexCode }} />
                                  )}
                                  {item.name}
                                </div>
                              </td>
                              <td className="py-3 px-4 capitalize">{item.type}</td>
                              <td className="py-3 px-4 text-right">
                                <span className={item.growthRate > 0 ? 'text-green-600' : 'text-red-600'}>
                                  {item.growthRate > 0 ? '+' : ''}{item.growthRate}%
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right">{item.magnitude.toFixed(1)}</td>
                              <td className="py-3 px-4">{item.phase}</td>
                              <td className="py-3 px-4">{item.region}</td>
                              <td className="py-3 px-4">
                                {rec && (
                                  <Badge style={{ backgroundColor: quadrantColors[rec.quadrant], color: 'white' }}>
                                    {quadrantLabels[rec.quadrant]}
                                  </Badge>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle>Recomendações</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {recommendations.map((rec) => (
                  <div
                    key={rec.name}
                    className="p-4 rounded-lg border"
                    style={{ borderColor: quadrantColors[rec.quadrant] }}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      {rec.quadrant === 'stars' && <CheckCircle className="h-5 w-5 text-green-500" />}
                      {rec.quadrant === 'question_marks' && <AlertTriangle className="h-5 w-5 text-yellow-500" />}
                      {rec.quadrant === 'cash_cows' && <TrendingUp className="h-5 w-5 text-blue-500" />}
                      {rec.quadrant === 'dogs' && <TrendingDown className="h-5 w-5 text-red-500" />}
                      <span className="font-medium">{rec.name}</span>
                    </div>
                    <p className="text-sm" style={{ color: quadrantColors[rec.quadrant] }}>
                      {quadrantLabels[rec.quadrant]}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
