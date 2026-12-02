'use client';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, Globe, Briefcase } from 'lucide-react';

interface FiltersProps {
  period: string;
  region: string;
  segment: string;
  onPeriodChange: (value: string) => void;
  onRegionChange: (value: string) => void;
  onSegmentChange: (value: string) => void;
}

export function Filters({
  period,
  region,
  segment,
  onPeriodChange,
  onRegionChange,
  onSegmentChange,
}: FiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-4 p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
      <div className="flex items-center gap-2">
        <Calendar className="w-4 h-4 text-slate-500" />
        <span className="text-sm font-medium text-slate-700">Período:</span>
        <Select value={period} onValueChange={onPeriodChange}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Selecione" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="30">Últimos 30 dias</SelectItem>
            <SelectItem value="60">Últimos 60 dias</SelectItem>
            <SelectItem value="90">Últimos 90 dias</SelectItem>
            <SelectItem value="365">Último ano</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        <Globe className="w-4 h-4 text-slate-500" />
        <span className="text-sm font-medium text-slate-700">Região:</span>
        <Select value={region} onValueChange={onRegionChange}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Selecione" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Global</SelectItem>
            <SelectItem value="EU">Europa</SelectItem>
            <SelectItem value="NA">América do Norte</SelectItem>
            <SelectItem value="SA">América do Sul</SelectItem>
            <SelectItem value="AS">Asia</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        <Briefcase className="w-4 h-4 text-slate-500" />
        <span className="text-sm font-medium text-slate-700">Segmento:</span>
        <Select value={segment} onValueChange={onSegmentChange}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Selecione" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="corporate">Corporativo</SelectItem>
            <SelectItem value="healthcare">Saúde</SelectItem>
            <SelectItem value="hospitality">Hospitalidade</SelectItem>
            <SelectItem value="industrial">Industrial</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
