'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Star, Palette, Layers, Shirt, Trash2 } from 'lucide-react';

interface FavoriteItem {
  id: string;
  itemType: string;
  itemId: string;
  createdAt: string;
  item: {
    id: string;
    name: string;
    hexCode?: string;
    growthRate: number;
    magnitude: number;
    category: { name: string };
    region: { name: string };
    type?: string;
    applicability?: string;
  } | null;
}

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      const res = await fetch('/api/favorites');
      const data = await res.json();
      setFavorites(data.favorites || []);
    } catch (error) {
      console.error('Error fetching favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  const removeFavorite = async (itemType: string, itemId: string) => {
    try {
      await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemType, itemId })
      });
      setFavorites(prev => prev.filter(f => !(f.itemType === itemType && f.itemId === itemId)));
    } catch (error) {
      console.error('Error removing favorite:', error);
    }
  };

  const filteredFavorites = activeTab === 'all' 
    ? favorites 
    : favorites.filter(f => f.itemType === activeTab);

  const colorCount = favorites.filter(f => f.itemType === 'color').length;
  const fabricCount = favorites.filter(f => f.itemType === 'fabric').length;
  const silhouetteCount = favorites.filter(f => f.itemType === 'silhouette').length;

  const getIcon = (type: string) => {
    switch (type) {
      case 'color': return <Palette className="h-5 w-5" />;
      case 'fabric': return <Layers className="h-5 w-5" />;
      case 'silhouette': return <Shirt className="h-5 w-5" />;
      default: return <Star className="h-5 w-5" />;
    }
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
          <h1 className="text-3xl font-bold text-gray-900">Meus Favoritos</h1>
          <p className="text-gray-500 mt-1">Tendências marcadas como favoritas</p>
        </div>
        <div className="flex items-center gap-2">
          <Star className="h-10 w-10 text-yellow-400 fill-yellow-400" />
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">
            Todos ({favorites.length})
          </TabsTrigger>
          <TabsTrigger value="color">
            <Palette className="h-4 w-4 mr-1" /> Cores ({colorCount})
          </TabsTrigger>
          <TabsTrigger value="fabric">
            <Layers className="h-4 w-4 mr-1" /> Tecidos ({fabricCount})
          </TabsTrigger>
          <TabsTrigger value="silhouette">
            <Shirt className="h-4 w-4 mr-1" /> Silhuetas ({silhouetteCount})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          {filteredFavorites.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Star className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">Nenhum favorito encontrado.</p>
                <p className="text-sm text-gray-400 mt-1">
                  Marque tendências como favoritas nos dashboards para vê-las aqui.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredFavorites.map((fav) => (
                <Card key={fav.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        {fav.itemType === 'color' && fav.item?.hexCode ? (
                          <div
                            className="w-10 h-10 rounded-lg border"
                            style={{ backgroundColor: fav.item.hexCode }}
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                            {getIcon(fav.itemType)}
                          </div>
                        )}
                        <div>
                          <CardTitle className="text-base">{fav.item?.name || 'Item'}</CardTitle>
                          <p className="text-xs text-gray-500 capitalize">{fav.itemType}</p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="p-1 text-red-500 hover:text-red-600"
                        onClick={() => removeFavorite(fav.itemType, fav.itemId)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Badge variant="secondary">
                          {fav.item?.category.name}
                        </Badge>
                        <span className={`text-sm font-medium ${
                          (fav.item?.growthRate || 0) > 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {(fav.item?.growthRate || 0) > 0 ? '+' : ''}{fav.item?.growthRate}%
                        </span>
                      </div>
                      <p className="text-xs text-gray-500">
                        Região: {fav.item?.region.name}
                      </p>
                      <p className="text-xs text-gray-400">
                        Adicionado em {new Date(fav.createdAt).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
