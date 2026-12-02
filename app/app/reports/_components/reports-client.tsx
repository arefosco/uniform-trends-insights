'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  FileText,
  Plus,
  Download,
  Trash2,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2,
  Eye,
  Calendar,
  BarChart3,
} from 'lucide-react';

interface Report {
  id: string;
  name: string;
  type: string;
  status: string;
  period: string;
  sections: string[];
  attributes: string[];
  regions: string[];
  segments: string[];
  notes: string | null;
  configJson: Record<string, unknown>;
  createdAt: string;
  completedAt: string | null;
}

interface Stats {
  total: number;
  completed: number;
  processing: number;
  pending: number;
}

const reportTypes = [
  { value: 'monthly', label: 'Mensal' },
  { value: 'quarterly', label: 'Trimestral' },
  { value: 'collection', label: 'Análise de Coleção' },
  { value: 'executive', label: 'Executivo' },
  { value: 'custom', label: 'Personalizado' },
];

const sections = [
  { id: 'executive_summary', label: 'Resumo Executivo' },
  { id: 'trend_charts', label: 'Gráficos de Tendência' },
  { id: 'comparative_tables', label: 'Tabelas Comparativas' },
  { id: 'recommendations', label: 'Recomendações' },
  { id: 'regional_analysis', label: 'Análise Regional' },
  { id: 'segment_analysis', label: 'Análise por Segmento' },
];

const attributes = [
  { id: 'color', label: 'Cores' },
  { id: 'fabric', label: 'Tecidos' },
  { id: 'silhouette', label: 'Silhuetas' },
];

const regions = ['Europa', 'América do Norte', 'América do Sul', 'Ásia', 'Global'];
const segments = ['Casual', 'Formal', 'Esportivo', 'Workwear', 'Streetwear'];

export function ReportsClient() {
  const [reports, setReports] = useState<Report[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, completed: 0, processing: 0, pending: 0 });
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [previewReport, setPreviewReport] = useState<Report | null>(null);
  const [creating, setCreating] = useState(false);

  const [newReport, setNewReport] = useState({
    name: '',
    type: 'monthly',
    period: new Date().toISOString().slice(0, 7),
    sections: ['executive_summary', 'trend_charts', 'recommendations'],
    attributes: ['color', 'fabric', 'silhouette'],
    regions: [] as string[],
    segments: [] as string[],
    notes: '',
  });

  const fetchReports = useCallback(async () => {
    try {
      const res = await fetch('/api/reports');
      const data = await res.json();
      setReports(data.reports || []);
      setStats(data.stats || { total: 0, completed: 0, processing: 0, pending: 0 });
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
    const interval = setInterval(fetchReports, 5000); // Poll for updates
    return () => clearInterval(interval);
  }, [fetchReports]);

  const handleCreate = async () => {
    if (!newReport.name || !newReport.type || !newReport.period) return;

    setCreating(true);
    try {
      await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReport),
      });

      setDialogOpen(false);
      setNewReport({
        name: '',
        type: 'monthly',
        period: new Date().toISOString().slice(0, 7),
        sections: ['executive_summary', 'trend_charts', 'recommendations'],
        attributes: ['color', 'fabric', 'silhouette'],
        regions: [],
        segments: [],
        notes: '',
      });
      fetchReports();
    } catch (error) {
      console.error('Error creating report:', error);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja excluir este relatório?')) return;

    try {
      await fetch('/api/reports', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      fetchReports();
    } catch (error) {
      console.error('Error deleting report:', error);
    }
  };

  const handleDownload = (report: Report) => {
    // Generate CSV from report data
    const data = report.configJson?.data as Record<string, unknown> | undefined;
    if (!data) {
      alert('Relatório ainda não foi processado');
      return;
    }

    let csv = 'Relatório: ' + report.name + '\n';
    csv += 'Período: ' + report.period + '\n';
    csv += 'Tipo: ' + reportTypes.find((t) => t.value === report.type)?.label + '\n\n';

    if (data.colors) {
      csv += '--- CORES ---\n';
      csv += 'Nome,Crescimento,Fase,Região\n';
      (data.colors as Array<{ name: string; growthRate: number; phase: string; region: { name: string } }>).forEach((c) => {
        csv += `${c.name},${c.growthRate.toFixed(1)}%,${c.phase},${c.region.name}\n`;
      });
      csv += '\n';
    }

    if (data.fabrics) {
      csv += '--- TECIDOS ---\n';
      csv += 'Nome,Crescimento,Fase,Região\n';
      (data.fabrics as Array<{ name: string; growthRate: number; phase: string; region: { name: string } }>).forEach((f) => {
        csv += `${f.name},${f.growthRate.toFixed(1)}%,${f.phase},${f.region.name}\n`;
      });
      csv += '\n';
    }

    if (data.silhouettes) {
      csv += '--- SILHUETAS ---\n';
      csv += 'Nome,Crescimento,Fase,Região\n';
      (data.silhouettes as Array<{ name: string; growthRate: number; phase: string; region: { name: string } }>).forEach((s) => {
        csv += `${s.name},${s.growthRate.toFixed(1)}%,${s.phase},${s.region.name}\n`;
      });
      csv += '\n';
    }

    if (data.recommendations) {
      csv += '--- RECOMENDAÇÕES ---\n';
      (data.recommendations as string[]).forEach((r) => {
        csv += r + '\n';
      });
    }

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.name.replace(/\s+/g, '_')}_${report.period}.csv`;
    a.click();
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Completo</Badge>;
      case 'processing':
        return <Badge className="bg-blue-100 text-blue-800"><Loader2 className="w-3 h-3 mr-1 animate-spin" />Processando</Badge>;
      case 'error':
        return <Badge className="bg-red-100 text-red-800"><AlertCircle className="w-3 h-3 mr-1" />Erro</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800"><Clock className="w-3 h-3 mr-1" />Pendente</Badge>;
    }
  };

  const toggleSection = (sectionId: string) => {
    setNewReport((prev) => ({
      ...prev,
      sections: prev.sections.includes(sectionId)
        ? prev.sections.filter((s) => s !== sectionId)
        : [...prev.sections, sectionId],
    }));
  };

  const toggleAttribute = (attrId: string) => {
    setNewReport((prev) => ({
      ...prev,
      attributes: prev.attributes.includes(attrId)
        ? prev.attributes.filter((a) => a !== attrId)
        : [...prev.attributes, attrId],
    }));
  };

  const toggleRegion = (region: string) => {
    setNewReport((prev) => ({
      ...prev,
      regions: prev.regions.includes(region)
        ? prev.regions.filter((r) => r !== region)
        : [...prev.regions, region],
    }));
  };

  const toggleSegment = (segment: string) => {
    setNewReport((prev) => ({
      ...prev,
      segments: prev.segments.includes(segment)
        ? prev.segments.filter((s) => s !== segment)
        : [...prev.segments, segment],
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-slate-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Relatórios</h1>
          <p className="text-slate-600">Gere e gerencie relatórios personalizados de tendências</p>
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Novo Relatório
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Gerar Novo Relatório</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Nome do Relatório *</Label>
                  <Input
                    value={newReport.name}
                    onChange={(e) => setNewReport((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder="Ex: Relatório Mensal Janeiro"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Tipo *</Label>
                  <Select
                    value={newReport.type}
                    onValueChange={(value) => setNewReport((prev) => ({ ...prev, type: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {reportTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Período *</Label>
                <Input
                  type="month"
                  value={newReport.period}
                  onChange={(e) => setNewReport((prev) => ({ ...prev, period: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label>Atributos a Incluir</Label>
                <div className="flex gap-4">
                  {attributes.map((attr) => (
                    <label key={attr.id} className="flex items-center space-x-2 cursor-pointer">
                      <Checkbox
                        checked={newReport.attributes.includes(attr.id)}
                        onCheckedChange={() => toggleAttribute(attr.id)}
                      />
                      <span className="text-sm">{attr.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Seções do Relatório</Label>
                <div className="grid grid-cols-2 gap-2">
                  {sections.map((section) => (
                    <label key={section.id} className="flex items-center space-x-2 cursor-pointer">
                      <Checkbox
                        checked={newReport.sections.includes(section.id)}
                        onCheckedChange={() => toggleSection(section.id)}
                      />
                      <span className="text-sm">{section.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Regiões (deixe vazio para todas)</Label>
                <div className="flex flex-wrap gap-2">
                  {regions.map((region) => (
                    <label key={region} className="flex items-center space-x-2 cursor-pointer">
                      <Checkbox
                        checked={newReport.regions.includes(region)}
                        onCheckedChange={() => toggleRegion(region)}
                      />
                      <span className="text-sm">{region}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Segmentos (deixe vazio para todos)</Label>
                <div className="flex flex-wrap gap-2">
                  {segments.map((segment) => (
                    <label key={segment} className="flex items-center space-x-2 cursor-pointer">
                      <Checkbox
                        checked={newReport.segments.includes(segment)}
                        onCheckedChange={() => toggleSegment(segment)}
                      />
                      <span className="text-sm">{segment}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Notas Adicionais</Label>
                <Input
                  value={newReport.notes}
                  onChange={(e) => setNewReport((prev) => ({ ...prev, notes: e.target.value }))}
                  placeholder="Observações para o relatório..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleCreate} disabled={creating || !newReport.name}>
                  {creating ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Gerando...</>
                  ) : (
                    <><FileText className="w-4 h-4 mr-2" />Gerar Relatório</>
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total de Relatórios</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <FileText className="w-8 h-8 text-slate-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Completos</p>
                <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Processando</p>
                <p className="text-2xl font-bold text-blue-600">{stats.processing}</p>
              </div>
              <Loader2 className="w-8 h-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Pendentes</p>
                <p className="text-2xl font-bold text-slate-600">{stats.pending}</p>
              </div>
              <Clock className="w-8 h-8 text-slate-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Reports List */}
      <Card>
        <CardHeader>
          <CardTitle>Histórico de Relatórios</CardTitle>
        </CardHeader>
        <CardContent>
          {reports.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Nenhum relatório gerado ainda.</p>
              <p className="text-sm">Clique em &quot;Novo Relatório&quot; para começar.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {reports.map((report) => (
                <div
                  key={report.id}
                  className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-white rounded-lg shadow-sm">
                      <FileText className="w-6 h-6 text-indigo-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-slate-900">{report.name}</h3>
                      <div className="flex items-center gap-3 text-sm text-slate-500">
                        <span className="flex items-center gap-1">
                          <BarChart3 className="w-3 h-3" />
                          {reportTypes.find((t) => t.value === report.type)?.label}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {report.period}
                        </span>
                        <span>
                          Criado em {new Date(report.createdAt).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {getStatusBadge(report.status)}
                    {report.status === 'completed' && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setPreviewReport(report)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDownload(report)}
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(report.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Preview Modal */}
      <Dialog open={!!previewReport} onOpenChange={() => setPreviewReport(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{previewReport?.name}</DialogTitle>
          </DialogHeader>
          {previewReport && (
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-3 gap-4">
                <Card>
                  <CardContent className="pt-4">
                    <p className="text-sm text-slate-600">Tipo</p>
                    <p className="font-medium">
                      {reportTypes.find((t) => t.value === previewReport.type)?.label}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-4">
                    <p className="text-sm text-slate-600">Período</p>
                    <p className="font-medium">{previewReport.period}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-4">
                    <p className="text-sm text-slate-600">Criado em</p>
                    <p className="font-medium">
                      {new Date(previewReport.createdAt).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </p>
                  </CardContent>
                </Card>
              </div>

              {(previewReport.configJson?.data as Record<string, unknown>) && (
                <>
                  {(previewReport.configJson.data as Record<string, unknown>).colorStats && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Cores</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-4 gap-4 mb-4">
                          <div>
                            <p className="text-sm text-slate-600">Total</p>
                            <p className="text-xl font-bold">
                              {((previewReport.configJson.data as Record<string, unknown>).colorStats as Record<string, number>).total}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-slate-600">Em Ascensão</p>
                            <p className="text-xl font-bold text-green-600">
                              {((previewReport.configJson.data as Record<string, unknown>).colorStats as Record<string, number>).rising}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-slate-600">Em Declínio</p>
                            <p className="text-xl font-bold text-red-600">
                              {((previewReport.configJson.data as Record<string, unknown>).colorStats as Record<string, number>).declining}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-slate-600">Cresc. Médio</p>
                            <p className="text-xl font-bold">
                              {((previewReport.configJson.data as Record<string, unknown>).colorStats as Record<string, number>).avgGrowth.toFixed(1)}%
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {(previewReport.configJson.data as Record<string, unknown>).recommendations && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Recomendações</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {((previewReport.configJson.data as Record<string, unknown>).recommendations as string[]).map((rec, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                              <span>{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  )}
                </>
              )}

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setPreviewReport(null)}>
                  Fechar
                </Button>
                <Button onClick={() => handleDownload(previewReport)}>
                  <Download className="w-4 h-4 mr-2" />
                  Baixar CSV
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
