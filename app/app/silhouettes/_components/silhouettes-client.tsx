'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from '@/components/charts/recharts-wrapper';
import { Shirt, TrendingUp, TrendingDown, Filter, Star, CheckCircle, AlertCircle, XCircle } from 'lucide-react';

interface Silhouette {
  id: string;
  name: string;
  type: string;
  growthRate: number;
  magnitude: number;
  phase: string;
  category: string;
  region: string;
  regionCode: string;
  applicability: string;
  sectors: string[];
  collarType: string | null;
  sleeveLength: string | null;
  pocketStyle: string | null;
  description: string | null;
  historicalData: { date: string; value: number }[];
}

interface Filters {
  categories: string[];
  types: string[];
  applicabilities: { value: string; label: string }[];
  sectors: string[];
}

const sectorLabels: Record<string, string> = {
  saude: 'Saúde',
  hospitalidade: 'Hospitalidade',
  corporativo: 'Corporativo',
  industrial: 'Industrial',
  educacao: 'Educação'
};

const applicabilityIcons: Record<string, React.ReactNode> = {
  direct: <CheckCircle className="h-4 w-4 text-green-500" />,
  adaptation: <AlertCircle className="h-4 w-4 text-yellow-500" />,
  not_applicable: <XCircle className="h-4 w-4 text-red-500" />
};

const applicabilityLabels: Record<string, string> = {
  direct: 'Diretamente Aplicável',
  adaptation: 'Com Adaptação',
  not_applicable: 'Não Aplicável'
};

export default function SilhouettesClient() {
  const [silhouettes, setSilhouettes] = useState<Silhouette[]>([]);
  const [filters, setFilters] = useState<Filters | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedApplicability, setSelectedApplicability] = useState('all');
  const [selectedSector, setSelectedSector] = useState('all');
  const [selectedSilhouette, setSelectedSilhouette] = useState<Silhouette | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchSilhouettes();
    fetchFavorites();
  }, [selectedCategory, selectedType, selectedApplicability, selectedSector]);

  const fetchSilhouettes = async () => {
    try {
      const params = new URLSearchParams();
      if (selectedCategory !== 'all') params.append('category', selectedCategory);
      if (selectedType !== 'all') params.append('type', selectedType);
      if (selectedApplicability !== 'all') params.append('applicability', selectedApplicability);
      if (selectedSector !== 'all') params.append('sector', selectedSector);

      const res = await fetch(`/api/silhouettes?${params}`);
      const data = await res.json();
      setSilhouettes(data.silhouettes || []);
      if (!filters) {
        setFilters({
          categories: data.categories || [],
          types: data.types || [],
          applicabilities: data.applicabilities || [],
          sectors: data.sectors || []
        });
      }
    } catch (error) {
      console.error('Error fetching silhouettes:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFavorites = async () => {
    try {
      const res = await fetch('/api/favorites');
      const data = await res.json();
      const silhouetteFavs = data.favorites
        .filter((f: { itemType: string }) => f.itemType === 'silhouette')
        .map((f: { itemId: string }) => f.itemId);
      setFavorites(new Set(silhouetteFavs));
    } catch (error) {
      console.error('Error fetching favorites:', error);
    }
  };

  const toggleFavorite = async (id: string) => {
    try {
      await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemType: 'silhouette', itemId: id })
      });
      setFavorites(prev => {
        const newSet = new Set(prev);
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        return newSet;
      });
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const topSilhouettes = silhouettes.slice(0, 5);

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
          <h1 className="text-3xl font-bold text-gray-900">Silhuetas & Estilos</h1>
          <p className="text-gray-500 mt-1">Tendências de formas e modelagens para uniformes</p>
        </div>
        <Shirt className="h-10 w-10 text-primary" />
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <span className="text-sm font-medium">Filtros:</span>
            </div>

            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas Categorias</SelectItem>
                {filters?.categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Tipo de Peça" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os Tipos</SelectItem>
                {filters?.types.map((type) => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedApplicability} onValueChange={setSelectedApplicability}>
              <SelectTrigger className="w-52">
                <SelectValue placeholder="Aplicabilidade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                {filters?.applicabilities.map((app) => (
                  <SelectItem key={app.value} value={app.value}>{app.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedSector} onValueChange={setSelectedSector}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Setor" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os Setores</SelectItem>
                {filters?.sectors.map((sector) => (
                  <SelectItem key={sector} value={sector}>{sectorLabels[sector] || sector}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button variant="outline" size="sm" onClick={() => {
              setSelectedCategory('all');
              setSelectedType('all');
              setSelectedApplicability('all');
              setSelectedSector('all');
            }}>
              Limpar Filtros
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Silhouettes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {silhouettes.map((silhouette) => (
          <Card 
            key={silhouette.id} 
            className={`hover:shadow-lg transition-all cursor-pointer ${
              selectedSilhouette?.id === silhouette.id ? 'ring-2 ring-primary' : ''
            }`}
            onClick={() => setSelectedSilhouette(silhouette)}
          >
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                    <Shirt className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-base">{silhouette.name}</CardTitle>
                    <p className="text-xs text-gray-500">{silhouette.type}</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="p-1"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFavorite(silhouette.id);
                  }}
                >
                  <Star className={`h-5 w-5 ${favorites.has(silhouette.id) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant={silhouette.category === 'Fitted' ? 'default' : 'secondary'}>
                    {silhouette.category}
                  </Badge>
                  <div className="flex items-center gap-1">
                    {silhouette.growthRate > 0 ? (
                      <TrendingUp className="h-4 w-4 text-green-500" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-500" />
                    )}
                    <span className={`text-sm font-medium ${silhouette.growthRate > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {silhouette.growthRate > 0 ? '+' : ''}{silhouette.growthRate}%
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {applicabilityIcons[silhouette.applicability]}
                  <span className="text-xs text-gray-600">
                    {applicabilityLabels[silhouette.applicability]}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1">
                  {silhouette.sectors.slice(0, 3).map((sector) => (
                    <Badge key={sector} variant="outline" className="text-xs">
                      {sectorLabels[sector] || sector}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {silhouettes.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <Shirt className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">Nenhuma silhueta encontrada com os filtros selecionados.</p>
          </CardContent>
        </Card>
      )}

      {/* Selected Silhouette Details */}
      {selectedSilhouette && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Shirt className="h-5 w-5" />
                Detalhes: {selectedSilhouette.name}
              </CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setSelectedSilhouette(null)}>
                Fechar
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Tipo de Peça</p>
                    <p className="font-medium">{selectedSilhouette.type}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Categoria</p>
                    <p className="font-medium">{selectedSilhouette.category}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Fase do Ciclo</p>
                    <p className="font-medium">{selectedSilhouette.phase}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Região</p>
                    <p className="font-medium">{selectedSilhouette.region}</p>
                  </div>
                </div>

                {(selectedSilhouette.collarType || selectedSilhouette.sleeveLength || selectedSilhouette.pocketStyle) && (
                  <div className="pt-4 border-t">
                    <h4 className="font-medium mb-3">Detalhes de Design</h4>
                    <div className="grid grid-cols-3 gap-4">
                      {selectedSilhouette.collarType && (
                        <div>
                          <p className="text-sm text-gray-500">Gola</p>
                          <p className="font-medium">{selectedSilhouette.collarType}</p>
                        </div>
                      )}
                      {selectedSilhouette.sleeveLength && (
                        <div>
                          <p className="text-sm text-gray-500">Manga</p>
                          <p className="font-medium">{selectedSilhouette.sleeveLength}</p>
                        </div>
                      )}
                      {selectedSilhouette.pocketStyle && (
                        <div>
                          <p className="text-sm text-gray-500">Bolso</p>
                          <p className="font-medium">{selectedSilhouette.pocketStyle}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="pt-4 border-t">
                  <h4 className="font-medium mb-3">Aplicabilidade para Uniformes</h4>
                  <div className="flex items-center gap-2 mb-2">
                    {applicabilityIcons[selectedSilhouette.applicability]}
                    <span className="font-medium">
                      {applicabilityLabels[selectedSilhouette.applicability]}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedSilhouette.sectors.map((sector) => (
                      <Badge key={sector} variant="outline">
                        {sectorLabels[sector] || sector}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-3">Evolução Temporal</h4>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={selectedSilhouette.historicalData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="date" 
                        tick={{ fontSize: 11 }}
                        tickFormatter={(value) => {
                          const date = new Date(value);
                          return date.toLocaleDateString('pt-BR', { month: 'short' });
                        }}
                      />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip 
                        labelFormatter={(value) => new Date(value).toLocaleDateString('pt-BR')}
                        formatter={(value: number) => [value.toFixed(1), 'Popularidade']}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="value" 
                        stroke="#3b82f6" 
                        strokeWidth={2}
                        dot={{ r: 3 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Top Silhouettes Chart */}
      {topSilhouettes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Top 5 Silhuetas em Crescimento</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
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
                  {topSilhouettes.map((s, i) => (
                    <Line
                      key={s.id}
                      data={s.historicalData}
                      type="monotone"
                      dataKey="value"
                      name={s.name}
                      stroke={['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'][i]}
                      strokeWidth={2}
                      dot={false}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
