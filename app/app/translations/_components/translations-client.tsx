'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Lightbulb,
  Loader2,
  CheckCircle,
  AlertCircle,
  XCircle,
  Building2,
  Heart,
  Briefcase,
  ShoppingBag,
  HardHat,
  GraduationCap,
  TrendingUp,
  Star,
} from 'lucide-react';

interface TranslationItem {
  id: string;
  itemType: string;
  itemId: string;
  professionalApplication: string;
  adaptationNotes: string | null;
  adequacy: string;
  sectors: string[];
  item: {
    id: string;
    name: string;
    growthRate: number;
    phase: string;
    region?: { name: string };
    hexCode?: string;
  } | null;
}

interface CaseStudy {
  id: string;
  title: string;
  context: string;
  insightUsed: string;
  result: string;
  sector: string;
  imageUrl: string | null;
  featured: boolean;
}

interface SectorInfo {
  id: string;
  name: string;
  count: number;
}

interface TranslationsData {
  translations: TranslationItem[];
  caseStudies: CaseStudy[];
  sectors: SectorInfo[];
}

const sectorIcons: Record<string, React.ReactNode> = {
  saude: <Heart className="w-4 h-4" />,
  hospitalidade: <Building2 className="w-4 h-4" />,
  corporativo: <Briefcase className="w-4 h-4" />,
  varejo: <ShoppingBag className="w-4 h-4" />,
  industrial: <HardHat className="w-4 h-4" />,
  educacao: <GraduationCap className="w-4 h-4" />,
};

const sectorColors: Record<string, string> = {
  saude: 'bg-red-100 text-red-800',
  hospitalidade: 'bg-purple-100 text-purple-800',
  corporativo: 'bg-blue-100 text-blue-800',
  varejo: 'bg-green-100 text-green-800',
  industrial: 'bg-orange-100 text-orange-800',
  educacao: 'bg-teal-100 text-teal-800',
};

export function TranslationsClient() {
  const [data, setData] = useState<TranslationsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [sectorFilter, setSectorFilter] = useState<string>('all');
  const [adequacyFilter, setAdequacyFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (sectorFilter !== 'all') params.set('sector', sectorFilter);
      if (adequacyFilter !== 'all') params.set('adequacy', adequacyFilter);
      if (typeFilter !== 'all') params.set('itemType', typeFilter);

      const res = await fetch(`/api/translations?${params.toString()}`);
      const result = await res.json();
      setData(result);
    } catch (error) {
      console.error('Error fetching translations:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [sectorFilter, adequacyFilter, typeFilter]);

  const getAdequacyIcon = (adequacy: string) => {
    switch (adequacy) {
      case 'direct':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'adaptation':
        return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      case 'not_applicable':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return null;
    }
  };

  const getAdequacyLabel = (adequacy: string) => {
    switch (adequacy) {
      case 'direct':
        return 'Aplicação Direta';
      case 'adaptation':
        return 'Com Adaptação';
      case 'not_applicable':
        return 'Não Aplicável';
      default:
        return adequacy;
    }
  };

  const getItemTypeLabel = (type: string) => {
    switch (type) {
      case 'color':
        return 'Cor';
      case 'fabric':
        return 'Tecido';
      case 'silhouette':
        return 'Silhueta';
      default:
        return type;
    }
  };

  const getSectorLabel = (sector: string) => {
    const labels: Record<string, string> = {
      saude: 'Saúde',
      hospitalidade: 'Hospitalidade',
      corporativo: 'Corporativo',
      varejo: 'Varejo',
      industrial: 'Industrial',
      educacao: 'Educação',
    };
    return labels[sector] || sector;
  };

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Tradução de Tendências para Uniformes</h1>
        <p className="text-slate-600">Aplicações práticas de tendências de moda no contexto profissional</p>
      </div>

      {/* Sector Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {data?.sectors?.map((sector) => (
          <Card
            key={sector.id}
            className={`cursor-pointer transition-all hover:shadow-md ${
              sectorFilter === sector.id ? 'ring-2 ring-blue-500' : ''
            }`}
            onClick={() => setSectorFilter(sectorFilter === sector.id ? 'all' : sector.id)}
          >
            <CardContent className="p-4 text-center">
              <div className={`w-10 h-10 mx-auto rounded-full flex items-center justify-center ${sectorColors[sector.id] || 'bg-slate-100'}`}>
                {sectorIcons[sector.id]}
              </div>
              <p className="font-medium mt-2">{sector.name}</p>
              <p className="text-xs text-slate-500">{sector.count} traduções</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="translations" className="space-y-6">
        <TabsList>
          <TabsTrigger value="translations">Traduções</TabsTrigger>
          <TabsTrigger value="cases">Casos de Sucesso</TabsTrigger>
        </TabsList>

        <TabsContent value="translations" className="space-y-6">
          {/* Filters */}
          <div className="flex flex-wrap gap-4">
            <div className="w-48">
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Tipo de Item" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os Tipos</SelectItem>
                  <SelectItem value="color">Cores</SelectItem>
                  <SelectItem value="fabric">Tecidos</SelectItem>
                  <SelectItem value="silhouette">Silhuetas</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="w-48">
              <Select value={adequacyFilter} onValueChange={setAdequacyFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Adequação" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  <SelectItem value="direct">Aplicação Direta</SelectItem>
                  <SelectItem value="adaptation">Com Adaptação</SelectItem>
                  <SelectItem value="not_applicable">Não Aplicável</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {(sectorFilter !== 'all' || adequacyFilter !== 'all' || typeFilter !== 'all') && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSectorFilter('all');
                  setAdequacyFilter('all');
                  setTypeFilter('all');
                }}
              >
                Limpar Filtros
              </Button>
            )}
          </div>

          {/* Translations List */}
          {data?.translations && data.translations.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.translations.map((translation) => (
                <Card key={translation.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        {translation.item?.hexCode && (
                          <div
                            className="w-6 h-6 rounded-full border"
                            style={{ backgroundColor: translation.item.hexCode }}
                          />
                        )}
                        <div>
                          <h4 className="font-medium">{translation.item?.name || 'Item'}</h4>
                          <p className="text-xs text-slate-500">
                            {getItemTypeLabel(translation.itemType)}
                            {translation.item?.region && ` • ${translation.item.region.name}`}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {translation.item?.growthRate !== undefined && (
                          <Badge variant="outline" className="text-xs">
                            <TrendingUp className="w-3 h-3 mr-1" />
                            {translation.item.growthRate.toFixed(1)}%
                          </Badge>
                        )}
                        {getAdequacyIcon(translation.adequacy)}
                      </div>
                    </div>

                    <div className="bg-slate-50 rounded-lg p-3 mb-3">
                      <div className="flex items-start gap-2">
                        <Lightbulb className="w-4 h-4 text-yellow-500 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-slate-800">
                            {translation.professionalApplication}
                          </p>
                          {translation.adaptationNotes && (
                            <p className="text-xs text-slate-500 mt-1">
                              Nota: {translation.adaptationNotes}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex flex-wrap gap-1">
                        {translation.sectors.map((sector) => (
                          <Badge key={sector} variant="outline" className={`text-xs ${sectorColors[sector] || ''}`}>
                            {getSectorLabel(sector)}
                          </Badge>
                        ))}
                      </div>
                      <Badge
                        className={`text-xs ${
                          translation.adequacy === 'direct'
                            ? 'bg-green-100 text-green-800'
                            : translation.adequacy === 'adaptation'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {getAdequacyLabel(translation.adequacy)}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <Lightbulb className="w-12 h-12 mx-auto text-slate-300 mb-4" />
                <h3 className="text-lg font-medium text-slate-700">Nenhuma tradução encontrada</h3>
                <p className="text-slate-500 mt-1">
                  {sectorFilter !== 'all' || adequacyFilter !== 'all' || typeFilter !== 'all'
                    ? 'Tente ajustar os filtros'
                    : 'As traduções serão adicionadas em breve'}
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="cases" className="space-y-6">
          {data?.caseStudies && data.caseStudies.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.caseStudies.map((caseStudy) => (
                <Card key={caseStudy.id} className={caseStudy.featured ? 'ring-2 ring-yellow-400' : ''}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg">{caseStudy.title}</CardTitle>
                      {caseStudy.featured && (
                        <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                      )}
                    </div>
                    <CardDescription>
                      <Badge className={sectorColors[caseStudy.sector] || 'bg-slate-100'}>
                        {getSectorLabel(caseStudy.sector)}
                      </Badge>
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3 text-sm">
                      <div>
                        <p className="font-medium text-slate-700">Contexto:</p>
                        <p className="text-slate-600">{caseStudy.context}</p>
                      </div>
                      <div>
                        <p className="font-medium text-slate-700">Insight Utilizado:</p>
                        <p className="text-slate-600">{caseStudy.insightUsed}</p>
                      </div>
                      <div>
                        <p className="font-medium text-slate-700">Resultado:</p>
                        <p className="text-green-600">{caseStudy.result}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <Star className="w-12 h-12 mx-auto text-slate-300 mb-4" />
                <h3 className="text-lg font-medium text-slate-700">Nenhum caso de sucesso ainda</h3>
                <p className="text-slate-500 mt-1">Casos de sucesso serão adicionados em breve</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
