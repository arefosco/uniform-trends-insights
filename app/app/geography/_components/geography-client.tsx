'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from '@/components/charts/recharts-wrapper';
import { Globe, TrendingUp, Palette, Layers, MapPin, ArrowRight } from 'lucide-react';

interface RegionData {
  id: string;
  name: string;
  code: string;
  topColors: { id: string; name: string; hexCode: string; growthRate: number; category: string }[];
  topFabrics: { id: string; name: string; growthRate: number; category: string }[];
  topSilhouettes: { id: string; name: string; type: string; growthRate: number; category: string }[];
  trendIndex: number;
  colorCount: number;
  fabricCount: number;
  silhouetteCount: number;
}

const regionIcons: Record<string, string> = {
  'EUR': '🇪🇺',
  'NAM': '🇺🇸',
  'SAM': '🇧🇷',
  'ASIA': '🇯🇵',
  'GLOBAL': '🌍'
};

export default function GeographyClient() {
  const [regions, setRegions] = useState<RegionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRegion1, setSelectedRegion1] = useState<string>('');
  const [selectedRegion2, setSelectedRegion2] = useState<string>('');
  const [compareType, setCompareType] = useState<'colors' | 'fabrics'>('colors');

  useEffect(() => {
    fetchRegions();
  }, []);

  const fetchRegions = async () => {
    try {
      const res = await fetch('/api/geography');
      const data = await res.json();
      setRegions(data.regions);
      if (data.regions.length >= 2) {
        setSelectedRegion1(data.regions[0].code);
        setSelectedRegion2(data.regions[1].code);
      }
    } catch (error) {
      console.error('Error fetching regions:', error);
    } finally {
      setLoading(false);
    }
  };

  const region1 = regions.find(r => r.code === selectedRegion1);
  const region2 = regions.find(r => r.code === selectedRegion2);

  const getComparisonData = () => {
    if (!region1 || !region2) return [];
    
    const items1 = compareType === 'colors' ? region1.topColors : region1.topFabrics;
    const items2 = compareType === 'colors' ? region2.topColors : region2.topFabrics;
    
    const allNames = [...new Set([...items1.map(i => i.name), ...items2.map(i => i.name)])];
    
    return allNames.slice(0, 8).map(name => {
      const item1 = items1.find(i => i.name === name);
      const item2 = items2.find(i => i.name === name);
      return {
        name,
        [region1.name]: item1?.growthRate || 0,
        [region2.name]: item2?.growthRate || 0
      };
    });
  };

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
          <h1 className="text-3xl font-bold text-gray-900">Análise Geográfica</h1>
          <p className="text-gray-500 mt-1">Compare tendências entre regiões do mundo</p>
        </div>
        <Globe className="h-10 w-10 text-primary" />
      </div>

      {/* Region Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {regions.map((region) => (
          <Card key={region.id} className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <span className="text-2xl">{regionIcons[region.code] || '🌍'}</span>
                <Badge variant={region.trendIndex > 15 ? 'default' : 'secondary'}>
                  {region.trendIndex > 0 ? '+' : ''}{region.trendIndex}%
                </Badge>
              </div>
              <CardTitle className="text-lg">{region.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Top Cores</p>
                  <div className="flex gap-1">
                    {region.topColors.slice(0, 4).map((color) => (
                      <div
                        key={color.id}
                        className="w-6 h-6 rounded-full border border-gray-200"
                        style={{ backgroundColor: color.hexCode }}
                        title={`${color.name} (+${color.growthRate}%)`}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Top Tecidos</p>
                  <div className="flex flex-wrap gap-1">
                    {region.topFabrics.slice(0, 2).map((fabric) => (
                      <Badge key={fabric.id} variant="outline" className="text-xs">
                        {fabric.name}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t">
                  <span className="flex items-center gap-1">
                    <Palette className="h-3 w-3" /> {region.colorCount}
                  </span>
                  <span className="flex items-center gap-1">
                    <Layers className="h-3 w-3" /> {region.fabricCount}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Region Comparison Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Comparar Regiões
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-4 mb-6">
            <Select value={selectedRegion1} onValueChange={setSelectedRegion1}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Região 1" />
              </SelectTrigger>
              <SelectContent>
                {regions.map((r) => (
                  <SelectItem key={r.code} value={r.code}>
                    {regionIcons[r.code]} {r.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <ArrowRight className="h-5 w-5 text-gray-400" />

            <Select value={selectedRegion2} onValueChange={setSelectedRegion2}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Região 2" />
              </SelectTrigger>
              <SelectContent>
                {regions.map((r) => (
                  <SelectItem key={r.code} value={r.code}>
                    {regionIcons[r.code]} {r.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex gap-2 ml-auto">
              <Button
                variant={compareType === 'colors' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setCompareType('colors')}
              >
                <Palette className="h-4 w-4 mr-1" /> Cores
              </Button>
              <Button
                variant={compareType === 'fabrics' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setCompareType('fabrics')}
              >
                <Layers className="h-4 w-4 mr-1" /> Tecidos
              </Button>
            </div>
          </div>

          {region1 && region2 && (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={getComparisonData()} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" domain={[0, 'dataMax + 5']} unit="%" />
                  <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(value: number) => `${value.toFixed(1)}%`} />
                  <Legend />
                  <Bar dataKey={region1.name} fill="#3b82f6" radius={[0, 4, 4, 0]} />
                  <Bar dataKey={region2.name} fill="#10b981" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Side by Side Details */}
      {region1 && region2 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="text-xl">{regionIcons[region1.code]}</span>
                {region1.name}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-sm text-gray-500 mb-2">Top 5 Cores</h4>
                  <div className="space-y-2">
                    {region1.topColors.map((color, i) => (
                      <div key={color.id} className="flex items-center gap-3">
                        <span className="text-gray-400 w-4">{i + 1}</span>
                        <div
                          className="w-8 h-8 rounded-lg border"
                          style={{ backgroundColor: color.hexCode }}
                        />
                        <span className="flex-1">{color.name}</span>
                        <Badge variant={color.growthRate > 15 ? 'default' : 'secondary'}>
                          +{color.growthRate}%
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="pt-4 border-t">
                  <h4 className="font-medium text-sm text-gray-500 mb-2">Top 5 Tecidos</h4>
                  <div className="space-y-2">
                    {region1.topFabrics.map((fabric, i) => (
                      <div key={fabric.id} className="flex items-center gap-3">
                        <span className="text-gray-400 w-4">{i + 1}</span>
                        <Layers className="h-5 w-5 text-gray-400" />
                        <span className="flex-1">{fabric.name}</span>
                        <Badge variant={fabric.growthRate > 15 ? 'default' : 'secondary'}>
                          +{fabric.growthRate}%
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="text-xl">{regionIcons[region2.code]}</span>
                {region2.name}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-sm text-gray-500 mb-2">Top 5 Cores</h4>
                  <div className="space-y-2">
                    {region2.topColors.map((color, i) => (
                      <div key={color.id} className="flex items-center gap-3">
                        <span className="text-gray-400 w-4">{i + 1}</span>
                        <div
                          className="w-8 h-8 rounded-lg border"
                          style={{ backgroundColor: color.hexCode }}
                        />
                        <span className="flex-1">{color.name}</span>
                        <Badge variant={color.growthRate > 15 ? 'default' : 'secondary'}>
                          +{color.growthRate}%
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="pt-4 border-t">
                  <h4 className="font-medium text-sm text-gray-500 mb-2">Top 5 Tecidos</h4>
                  <div className="space-y-2">
                    {region2.topFabrics.map((fabric, i) => (
                      <div key={fabric.id} className="flex items-center gap-3">
                        <span className="text-gray-400 w-4">{i + 1}</span>
                        <Layers className="h-5 w-5 text-gray-400" />
                        <span className="flex-1">{fabric.name}</span>
                        <Badge variant={fabric.growthRate > 15 ? 'default' : 'secondary'}>
                          +{fabric.growthRate}%
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
