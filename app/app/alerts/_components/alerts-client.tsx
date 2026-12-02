'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Bell,
  Plus,
  Trash2,
  PlayCircle,
  PauseCircle,
  Loader2,
  TrendingUp,
  TrendingDown,
  ArrowRightLeft,
  AlertTriangle,
} from 'lucide-react';

interface AlertTrigger {
  id: string;
  triggeredAt: string;
  currentValue: number;
  message: string;
  read: boolean;
}

interface Alert {
  id: string;
  name: string;
  itemType: string;
  itemId: string | null;
  itemName: string;
  conditionType: string;
  threshold: number | null;
  targetPhase: string | null;
  geography: string | null;
  segment: string | null;
  active: boolean;
  createdAt: string;
  triggers: AlertTrigger[];
}

export function AlertsClient() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // New alert form state
  const [newAlert, setNewAlert] = useState({
    name: '',
    itemType: 'color',
    conditionType: 'exceeds',
    threshold: 5,
    targetPhase: '',
    geography: '',
    segment: '',
  });

  const fetchAlerts = async () => {
    try {
      const res = await fetch('/api/alerts');
      const data = await res.json();
      setAlerts(data);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const handleCreateAlert = async () => {
    if (!newAlert.name) return;
    setSaving(true);
    try {
      await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAlert),
      });
      await fetchAlerts();
      setDialogOpen(false);
      setNewAlert({
        name: '',
        itemType: 'color',
        conditionType: 'exceeds',
        threshold: 5,
        targetPhase: '',
        geography: '',
        segment: '',
      });
    } catch (error) {
      console.error('Error creating alert:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAlert = async (id: string, active: boolean) => {
    try {
      await fetch('/api/alerts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, active: !active }),
      });
      await fetchAlerts();
    } catch (error) {
      console.error('Error toggling alert:', error);
    }
  };

  const handleDeleteAlert = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este alerta?')) return;
    try {
      await fetch(`/api/alerts?id=${id}`, { method: 'DELETE' });
      await fetchAlerts();
    } catch (error) {
      console.error('Error deleting alert:', error);
    }
  };

  const getConditionIcon = (type: string) => {
    switch (type) {
      case 'exceeds':
        return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'falls_below':
        return <TrendingDown className="w-4 h-4 text-red-500" />;
      case 'phase_change':
        return <ArrowRightLeft className="w-4 h-4 text-purple-500" />;
      default:
        return <Bell className="w-4 h-4" />;
    }
  };

  const getConditionText = (alert: Alert) => {
    switch (alert.conditionType) {
      case 'exceeds':
        return `Crescimento > ${alert.threshold}%`;
      case 'falls_below':
        return `Crescimento < ${alert.threshold}%`;
      case 'phase_change':
        return `Mudança para ${alert.targetPhase || 'qualquer fase'}`;
      default:
        return 'Condição desconhecida';
    }
  };

  const getItemTypeLabel = (type: string) => {
    switch (type) {
      case 'color':
        return 'Cores';
      case 'fabric':
        return 'Tecidos';
      case 'silhouette':
        return 'Silhuetas';
      default:
        return type;
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Alertas</h1>
          <p className="text-slate-600">Configure notificações para mudanças nas tendências</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Criar Alerta
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Criar Novo Alerta</DialogTitle>
              <DialogDescription>
                Configure as condições para ser notificado automaticamente
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Nome do Alerta</Label>
                <Input
                  placeholder="Ex: Cores em alta"
                  value={newAlert.name}
                  onChange={(e) => setNewAlert({ ...newAlert, name: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tipo de Item</Label>
                  <Select
                    value={newAlert.itemType}
                    onValueChange={(v) => setNewAlert({ ...newAlert, itemType: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="color">Cores</SelectItem>
                      <SelectItem value="fabric">Tecidos</SelectItem>
                      <SelectItem value="silhouette">Silhuetas</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Condição</Label>
                  <Select
                    value={newAlert.conditionType}
                    onValueChange={(v) => setNewAlert({ ...newAlert, conditionType: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="exceeds">Crescimento Excede</SelectItem>
                      <SelectItem value="falls_below">Crescimento Abaixo</SelectItem>
                      <SelectItem value="phase_change">Mudança de Fase</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {newAlert.conditionType !== 'phase_change' ? (
                <div className="space-y-2">
                  <Label>Threshold (%)</Label>
                  <Input
                    type="number"
                    value={newAlert.threshold}
                    onChange={(e) =>
                      setNewAlert({ ...newAlert, threshold: parseFloat(e.target.value) || 0 })
                    }
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <Label>Fase Alvo</Label>
                  <Select
                    value={newAlert.targetPhase}
                    onValueChange={(v) => setNewAlert({ ...newAlert, targetPhase: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a fase" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Edgy">Edgy</SelectItem>
                      <SelectItem value="Trendy">Trendy</SelectItem>
                      <SelectItem value="Mainstream">Mainstream</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Geografia (opcional)</Label>
                  <Select
                    value={newAlert.geography}
                    onValueChange={(v) => setNewAlert({ ...newAlert, geography: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Todas" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Todas</SelectItem>
                      <SelectItem value="Europa">Europa</SelectItem>
                      <SelectItem value="América do Norte">América do Norte</SelectItem>
                      <SelectItem value="América do Sul">América do Sul</SelectItem>
                      <SelectItem value="Ásia">Ásia</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Segmento (opcional)</Label>
                  <Select
                    value={newAlert.segment}
                    onValueChange={(v) => setNewAlert({ ...newAlert, segment: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Todos" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Todos</SelectItem>
                      <SelectItem value="Edgy">Edgy</SelectItem>
                      <SelectItem value="Trendy">Trendy</SelectItem>
                      <SelectItem value="Mainstream">Mainstream</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleCreateAlert} disabled={saving || !newAlert.name}>
                {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Criar Alerta
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Alertas Ativos</p>
                <p className="text-2xl font-bold">{alerts.filter((a) => a.active).length}</p>
              </div>
              <Bell className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Disparados Recentemente</p>
                <p className="text-2xl font-bold">
                  {alerts.reduce((acc, a) => acc + a.triggers.length, 0)}
                </p>
              </div>
              <AlertTriangle className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Total de Alertas</p>
                <p className="text-2xl font-bold">{alerts.length}</p>
              </div>
              <Bell className="w-8 h-8 text-slate-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alerts List */}
      <Card>
        <CardHeader>
          <CardTitle>Seus Alertas</CardTitle>
          <CardDescription>Gerencie seus alertas de tendências</CardDescription>
        </CardHeader>
        <CardContent>
          {alerts.length > 0 ? (
            <div className="space-y-4">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`p-4 rounded-lg border ${
                    alert.active ? 'bg-white border-slate-200' : 'bg-slate-50 border-slate-100'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-slate-100 rounded-lg">
                        {getConditionIcon(alert.conditionType)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{alert.name}</h4>
                          {!alert.active && (
                            <Badge variant="outline" className="text-xs">
                              Pausado
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-slate-500 mt-1">
                          {getItemTypeLabel(alert.itemType)} • {getConditionText(alert)}
                        </p>
                        {(alert.geography || alert.segment) && (
                          <p className="text-xs text-slate-400 mt-1">
                            {alert.geography && `Região: ${alert.geography}`}
                            {alert.geography && alert.segment && ' • '}
                            {alert.segment && `Segmento: ${alert.segment}`}
                          </p>
                        )}
                        {alert.triggers.length > 0 && (
                          <div className="mt-2 p-2 bg-orange-50 rounded text-sm">
                            <p className="text-orange-700 font-medium">
                              Último disparo: {formatDate(alert.triggers[0].triggeredAt)}
                            </p>
                            <p className="text-orange-600 text-xs">
                              {alert.triggers[0].message}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleToggleAlert(alert.id, alert.active)}
                        title={alert.active ? 'Pausar' : 'Ativar'}
                      >
                        {alert.active ? (
                          <PauseCircle className="w-5 h-5 text-slate-500" />
                        ) : (
                          <PlayCircle className="w-5 h-5 text-green-500" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteAlert(alert.id)}
                        title="Excluir"
                      >
                        <Trash2 className="w-5 h-5 text-red-500" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Bell className="w-12 h-12 mx-auto text-slate-300 mb-4" />
              <h3 className="text-lg font-medium text-slate-700">Nenhum alerta configurado</h3>
              <p className="text-slate-500 mt-1">Crie seu primeiro alerta para ser notificado</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
