'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Lightbulb, AlertTriangle, TrendingUp, Sparkles } from 'lucide-react';
import type { Insight } from '@/lib/types';
import { cn } from '@/lib/utils';

interface InsightCardProps {
  insight: Insight;
}

export function InsightCard({ insight }: InsightCardProps) {
  const getIcon = () => {
    switch (insight?.type) {
      case 'opportunity':
        return <TrendingUp className="w-5 h-5 text-emerald-500" />;
      case 'alert':
        return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      case 'innovation':
        return <Sparkles className="w-5 h-5 text-purple-500" />;
      default:
        return <Lightbulb className="w-5 h-5 text-blue-500" />;
    }
  };

  const getTypeLabel = () => {
    switch (insight?.type) {
      case 'opportunity':
        return { label: 'Oportunidade', variant: 'success' as const };
      case 'alert':
        return { label: 'Alerta', variant: 'warning' as const };
      case 'innovation':
        return { label: 'Inovação', variant: 'default' as const };
      default:
        return { label: 'Insight', variant: 'secondary' as const };
    }
  };

  const typeInfo = getTypeLabel();

  return (
    <Card className="hover:shadow-md transition-shadow duration-200">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className={cn(
            'p-2 rounded-lg',
            insight?.type === 'opportunity' && 'bg-emerald-50',
            insight?.type === 'alert' && 'bg-amber-50',
            insight?.type === 'innovation' && 'bg-purple-50',
            !['opportunity', 'alert', 'innovation'].includes(insight?.type ?? '') && 'bg-blue-50'
          )}>
            {getIcon()}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <Badge variant={typeInfo?.variant}>{typeInfo?.label}</Badge>
              {(insight?.priority ?? 0) > 7 && (
                <Badge variant="destructive">Alta Prioridade</Badge>
              )}
            </div>
            <h4 className="font-semibold text-slate-800 mb-1">
              {insight?.title ?? 'Insight'}
            </h4>
            <p className="text-sm text-slate-600">
              {insight?.description ?? ''}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
