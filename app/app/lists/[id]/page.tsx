'use client';

import { useState, useEffect, use } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Trash2, Palette, Layers, Shirt, TrendingUp, TrendingDown } from 'lucide-react';
import Link from 'next/link';

interface ListItem {
  id: string;
  itemType: string;
  itemId: string;
  details: {
    id: string;
    name: string;
    hexCode?: string;
    growthRate: number;
    magnitude: number;
    category: { name: string };
    region: { name: string };
    type?: string;
  } | null;
}

interface ListData {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  items: ListItem[];
}

export default function ListDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const [list, setList] = useState<ListData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchList();
  }, [resolvedParams.id]);

  const fetchList = async () => {
    try {
      const res = await fetch(`/api/lists/${resolvedParams.id}`);
      const data = await res.json();
      setList(data.list);
    } catch (error) {
      console.error('Error fetching list:', error);
    } finally {
      setLoading(false);
    }
  };

  const removeItem = async (itemId: string) => {
    if (!list) return;
    try {
      await fetch(`/api/lists/${list.id}/items`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId })
      });
      setList(prev => prev ? {
        ...prev,
        items: prev.items.filter(i => i.id !== itemId)
      } : null);
    } catch (error) {
      console.error('Error removing item:', error);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'color': return <Palette className="h-5 w-5" />;
      case 'fabric': return <Layers className="h-5 w-5" />;
      case 'silhouette': return <Shirt className="h-5 w-5" />;
      default: return null;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!list) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-gray-500">Lista não encontrada.</p>
          <Link href="/lists">
            <Button className="mt-4">
              <ArrowLeft className="h-4 w-4 mr-2" /> Voltar para Listas
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  const colorItems = list.items.filter(i => i.itemType === 'color');
  const fabricItems = list.items.filter(i => i.itemType === 'fabric');
  const silhouetteItems = list.items.filter(i => i.itemType === 'silhouette');

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/lists">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-1" /> Voltar
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{list.name}</h1>
          {list.description && (
            <p className="text-gray-500 mt-1">{list.description}</p>
          )}
        </div>
      </div>

      <div className="flex gap-2">
        <Badge variant="outline">
          <Palette className="h-3 w-3 mr-1" /> {colorItems.length} cores
        </Badge>
        <Badge variant="outline">
          <Layers className="h-3 w-3 mr-1" /> {fabricItems.length} tecidos
        </Badge>
        <Badge variant="outline">
          <Shirt className="h-3 w-3 mr-1" /> {silhouetteItems.length} silhuetas
        </Badge>
      </div>

      {list.items.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-500">Esta lista está vazia.</p>
            <p className="text-sm text-gray-400 mt-1">
              Adicione itens a esta lista nos dashboards de cores, tecidos ou silhuetas.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {list.items.map((item) => (
            <Card key={item.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    {item.itemType === 'color' && item.details?.hexCode ? (
                      <div
                        className="w-10 h-10 rounded-lg border"
                        style={{ backgroundColor: item.details.hexCode }}
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                        {getIcon(item.itemType)}
                      </div>
                    )}
                    <div>
                      <CardTitle className="text-base">{item.details?.name || 'Item'}</CardTitle>
                      <p className="text-xs text-gray-500 capitalize">{item.itemType}</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="p-1 text-red-500 hover:text-red-600"
                    onClick={() => removeItem(item.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary">
                      {item.details?.category.name}
                    </Badge>
                    <div className="flex items-center gap-1">
                      {(item.details?.growthRate || 0) > 0 ? (
                        <TrendingUp className="h-4 w-4 text-green-500" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-red-500" />
                      )}
                      <span className={`text-sm font-medium ${
                        (item.details?.growthRate || 0) > 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {(item.details?.growthRate || 0) > 0 ? '+' : ''}{item.details?.growthRate}%
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500">
                    Região: {item.details?.region.name}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
