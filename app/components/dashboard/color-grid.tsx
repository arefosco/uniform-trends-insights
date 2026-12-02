'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown } from 'lucide-react';
import type { ColorTrend } from '@/lib/types';

interface ColorGridProps {
  colors: ColorTrend[];
  onColorClick?: (color: ColorTrend) => void;
}

export function ColorGrid({ colors, onColorClick }: ColorGridProps) {
  const safeColors = colors ?? [];

  if (safeColors?.length === 0) {
    return (
      <div className="text-center py-12 text-slate-500">
        Nenhuma cor encontrada para os filtros selecionados
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
      {safeColors?.map?.((color) => (
        <Card
          key={color?.id ?? ''}
          className="cursor-pointer hover:shadow-lg transition-all duration-200 hover:-translate-y-1 overflow-hidden"
          onClick={() => onColorClick?.(color)}
        >
          <div
            className="h-24 w-full"
            style={{ backgroundColor: color?.hexCode ?? '#cccccc' }}
          />
          <CardContent className="p-3">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h4 className="font-semibold text-sm text-slate-800">
                  {color?.name ?? 'Cor'}
                </h4>
                <p className="text-xs text-slate-500 font-mono">
                  {color?.hexCode ?? '#000000'}
                </p>
              </div>
              {(color?.growthRate ?? 0) > 0 ? (
                <Badge variant="success" className="flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  +{(color?.growthRate ?? 0)?.toFixed?.(1)}%
                </Badge>
              ) : (
                <Badge variant="warning" className="flex items-center gap-1">
                  <TrendingDown className="w-3 h-3" />
                  {(color?.growthRate ?? 0)?.toFixed?.(1)}%
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                {color?.category?.name ?? color?.segment ?? 'Geral'}
              </Badge>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
