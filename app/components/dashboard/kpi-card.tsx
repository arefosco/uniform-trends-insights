'use client';

import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: string | number;
  change?: number;
  icon: LucideIcon;
  iconColor?: string;
  description?: string;
}

export function KpiCard({
  title,
  value,
  change,
  icon: Icon,
  iconColor = 'text-blue-500',
  description,
}: KpiCardProps) {
  const getTrendIcon = () => {
    if (change === undefined || change === null) return null;
    if (change > 0) return <TrendingUp className="w-4 h-4 text-emerald-500" />;
    if (change < 0) return <TrendingDown className="w-4 h-4 text-red-500" />;
    return <Minus className="w-4 h-4 text-slate-400" />;
  };

  const getTrendColor = () => {
    if (change === undefined || change === null) return 'text-slate-500';
    if (change > 0) return 'text-emerald-600';
    if (change < 0) return 'text-red-600';
    return 'text-slate-500';
  };

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow duration-200">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
            <p className="text-2xl font-bold text-slate-900">{value}</p>
            {change !== undefined && change !== null && (
              <div className="flex items-center gap-1 mt-2">
                {getTrendIcon()}
                <span className={cn('text-sm font-medium', getTrendColor())}>
                  {change > 0 ? '+' : ''}{change?.toFixed?.(1) ?? '0'}%
                </span>
                <span className="text-xs text-slate-400">vs. período anterior</span>
              </div>
            )}
            {description && (
              <p className="text-xs text-slate-400 mt-2">{description}</p>
            )}
          </div>
          <div className={cn('p-3 rounded-xl bg-slate-50', iconColor?.replace?.('text-', 'bg-')?.replace?.('500', '100') ?? 'bg-blue-100')}>
            <Icon className={cn('w-6 h-6', iconColor)} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
