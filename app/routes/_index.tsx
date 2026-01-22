import { useState, useCallback, useEffect } from "react";
import type { MetaFunction } from "@remix-run/node";
import { toast } from "sonner";
import MainLayout from "~/components/templates/MainLayout";
import ControlPanel from "~/components/organisms/ControlPanel";
import { trpc } from "~/lib/trpc";

export const meta: MetaFunction = () => {
  return [
    { title: "CurationOps Dashboard" },
    { name: "description", content: "Dashboard de Orquestração de Curadoria" },
  ];
};

interface HealthData {
  s3?: {
    status: string;
    bucket: string;
  };
  rabbitmq?: {
    status: string;
    queue: string;
  };
  overall?: string;
}

interface StatsData {
  total_scanned?: number;
  images_sent?: number;
  files_ignored?: number;
  errors?: number;
  status?: string;
  error_message?: string;
  ignored_reasons?: {
    directory?: number;
    contains_banner?: number;
    invalid_extension?: number;
  };
}

interface QueueStats {
  queue_name?: string;
  message_count?: number;
}

interface LogEntry {
  timestamp: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
}

export default function Index() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  
  // tRPC Queries
  const healthQuery = trpc.getHealth.useQuery(undefined, {
    refetchInterval: 10000,
  });

  const queueQuery = trpc.getQueueStats.useQuery(undefined, {
    refetchInterval: 10000,
  });

  // Handle health status logging
  useEffect(() => {
    if (healthQuery.data) {
      if (healthQuery.data.overall === "healthy") {
        addLogOnce("Todos os serviços estão operacionais", "success");
      } else {
        addLogOnce("Alguns serviços estão indisponíveis", "warning");
      }
    }
  }, [healthQuery.data]);

  // tRPC Mutations
  const testConnectionsMutation = trpc.testConnections.useMutation({
    onSuccess: (data) => {
      if (data.overall === "healthy") {
        addLog("✓ Teste concluído: Todas as conexões estão funcionando", "success");
        toast.success("Conexões testadas com sucesso!");
        queueQuery.refetch();
      } else {
        addLog("✗ Teste concluído: Algumas conexões falharam", "error");
        toast.warning("Algumas conexões falharam no teste");
      }
    },
    onError: (error) => {
      addLog(`✗ Erro no teste de conexão: ${error.message}`, "error");
      toast.error("Falha no teste de conexão");
    }
  });

  const startScanMutation = trpc.startScan.useMutation({
    onSuccess: (scanStats) => {
      setStats(scanStats as any);
      if (scanStats.status === "completed") {
        addLog(`Varredura concluída com sucesso!`, "success");
        addLog(`Total processado: ${scanStats.total_scanned} arquivos`, "info");
        addLog(`Imagens enviadas: ${scanStats.images_sent}`, "success");
        addLog(`Arquivos ignorados: ${scanStats.files_ignored}`, "warning");
        if (scanStats.errors > 0) {
          addLog(`Erros encontrados: ${scanStats.errors}`, "error");
        }
        toast.success(`Processamento concluído! ${scanStats.images_sent} imagens enviadas.`);
        queueQuery.refetch();
      } else {
        addLog(`Erro durante a varredura: ${scanStats.error_message}`, "error");
        toast.error("Erro durante o processamento");
      }
    },
    onError: (error) => {
      addLog(`Erro crítico: ${error.message}`, "error");
      toast.error("Falha ao executar a varredura");
    }
  });

  // Format timestamp
  const formatTime = () => {
    const now = new Date();
    return now.toLocaleTimeString("pt-BR");
  };

  // Add log entry
  const addLog = useCallback(
    (message: string, type: "info" | "success" | "warning" | "error" = "info") => {
      setLogs((prev) =>
        [{ timestamp: formatTime(), message, type }, ...prev].slice(0, 50)
      );
    },
    []
  );

  // Helper to add log only if status changed
  const addLogOnce = (message: string, type: "info" | "success" | "warning" | "error") => {
    setLogs((prev) => {
      if (prev.length > 0 && prev[0].message === message) return prev;
      return [{ timestamp: formatTime(), message, type }, ...prev].slice(0, 50);
    });
  };

  // Manual connection test
  const handleTestConnection = async () => {
    addLog("Iniciando teste de conexão manual...", "info");
    toast.info("Testando conexões...");
    testConnectionsMutation.mutate();
  };

  // Start curation scan
  const handleStartScan = async () => {
    if (healthQuery.data?.overall !== "healthy") {
      toast.error("Verifique as conexões dos serviços antes de iniciar");
      return;
    }

    addLog("Iniciando varredura de curadoria...", "info");
    toast.info("Iniciando processamento...");
    startScanMutation.mutate();
  };

  // Initial load logging
  useEffect(() => {
    addLog("Dashboard inicializado", "info");
  }, [addLog]);

  if (healthQuery.isLoading && !healthQuery.data) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
            <p className="text-gray-400">Carregando dashboard...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <ControlPanel
        health={healthQuery.data as any}
        stats={stats}
        queueStats={queueQuery.data as any}
        logs={logs}
        onStartScan={handleStartScan}
        onTestConnection={handleTestConnection}
        isRunning={startScanMutation.isPending}
        isTestingConnection={testConnectionsMutation.isPending}
      />
    </MainLayout>
  );
}
