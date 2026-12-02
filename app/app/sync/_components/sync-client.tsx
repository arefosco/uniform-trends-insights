'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  Database,
  Loader2,
  AlertCircle,
} from 'lucide-react';

interface SyncLog {
  id: string;
  status: string;
  startedAt: string;
  completedAt: string | null;
  recordsAdded: number;
  recordsUpdated: number;
  errorMessage: string | null;
}

interface SyncData {
  logs: SyncLog[];
  lastSuccess: SyncLog | null;
  isRunning: boolean;
  stats: {
    totalColors: number;
    totalFabrics: number;
    totalSilhouettes: number;
  };
}

export function SyncClient() {
  const [data, setData] = useState<SyncData | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/sync');
      const result = await res.json();
      setData(result);
    } catch (error) {
      console.error('Error fetching sync data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000); // Refresh every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await fetch('/api/sync', { method: 'POST' });
      await fetchData();
    } catch (error) {
      console.error('Error running sync:', error);
    } finally {
      setSyncing(false);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'running':
        return <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />;
      default:
        return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'success':
        return <Badge className="bg-green-100 text-green-800">Sucesso</Badge>;
      case 'error':
        return <Badge className="bg-red-100 text-red-800">Erro</Badge>;
      case 'running':
        return <Badge className="bg-blue-100 text-blue-800">Em Execução</Badge>;
      default:
        return <Badge variant="outline">Desconhecido</Badge>;
    }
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
          <h1 className="text-2xl font-bold text-slate-900">Sincronização de Dados</h1>
          <p className="text-slate-600">Gerencie a sincronização com a API Heuritech</p>
        </div>
        <Button
          onClick={handleSync}
          disabled={syncing || data?.isRunning}
          className="gap-2"
        >
          {syncing || data?.isRunning ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <RefreshCw className="w-4 h-4" />
          )}
          {syncing || data?.isRunning ? 'Sincronizando...' : 'Sincronizar Agora'}
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Database className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Última Sincronização</p>
                <p className="font-semibold">
                  {data?.lastSuccess?.completedAt
                    ? formatDate(data.lastSuccess.completedAt)
                    : 'Nunca'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <span className="text-xl">🎨</span>
              </div>
              <div>
                <p className="text-sm text-slate-500">Cores</p>
                <p className="font-semibold text-xl">{data?.stats?.totalColors || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <span className="text-xl">🧵</span>
              </div>
              <div>
                <p className="text-sm text-slate-500">Tecidos</p>
                <p className="font-semibold text-xl">{data?.stats?.totalFabrics || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <span className="text-xl">👔</span>
              </div>
              <div>
                <p className="text-sm text-slate-500">Silhuetas</p>
                <p className="font-semibold text-xl">{data?.stats?.totalSilhouettes || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sync Log */}
      <Card>
        <CardHeader>
          <CardTitle>Histórico de Sincronizações</CardTitle>
          <CardDescription>Registro das últimas sincronizações realizadas</CardDescription>
        </CardHeader>
        <CardContent>
          {data?.logs && data.logs.length > 0 ? (
            <div className="space-y-3">
              {data.logs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between p-4 bg-slate-50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    {getStatusIcon(log.status)}
                    <div>
                      <p className="font-medium">Sincronização {formatDate(log.startedAt)}</p>
                      {log.completedAt && (
                        <p className="text-sm text-slate-500">
                          Concluído em {formatDate(log.completedAt)}
                        </p>
                      )}
                      {log.errorMessage && (
                        <p className="text-sm text-red-600 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {log.errorMessage}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {log.status === 'success' && (
                      <div className="text-sm text-slate-600">
                        <span className="font-medium">{log.recordsUpdated}</span> atualizados
                      </div>
                    )}
                    {getStatusBadge(log.status)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-500">
              Nenhuma sincronização realizada ainda
            </div>
          )}
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-900">Sincronização Automática</h4>
              <p className="text-sm text-blue-700 mt-1">
                A sincronização com a API Heuritech é executada automaticamente toda semana
                (domingo às 2h). Você também pode iniciar uma sincronização manual a qualquer momento.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
