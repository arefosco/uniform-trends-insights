'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';

interface DataPoint {
  date: string;
  [key: string]: string | number;
}

interface TrendChartProps {
  title: string;
  data: DataPoint[];
  lines: { key: string; color: string; name: string }[];
  loading?: boolean;
}

export function TrendChart({ title, data, lines, loading }: TrendChartProps) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-800">{title}</CardTitle>
        </CardHeader>
        <CardContent className="h-80 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        </CardContent>
      </Card>
    );
  }

  const safeData = data ?? [];

  if (safeData?.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-800">{title}</CardTitle>
        </CardHeader>
        <CardContent className="h-80 flex items-center justify-center text-slate-500">
          Nenhum dado disponível para o período selecionado
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-slate-800">{title}</CardTitle>
      </CardHeader>
      <CardContent className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={safeData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
            <XAxis
              dataKey="date"
              tickLine={false}
              tick={{ fontSize: 10 }}
              axisLine={{ stroke: '#e2e8f0' }}
            />
            <YAxis
              tickLine={false}
              tick={{ fontSize: 10 }}
              axisLine={{ stroke: '#e2e8f0' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                fontSize: '11px',
              }}
            />
            <Legend verticalAlign="top" wrapperStyle={{ fontSize: 11 }} />
            {(lines ?? [])?.map?.((line) => (
              <Line
                key={line?.key ?? ''}
                type="monotone"
                dataKey={line?.key ?? ''}
                stroke={line?.color ?? '#60B5FF'}
                name={line?.name ?? ''}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
