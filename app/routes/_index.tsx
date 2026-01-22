import { useState, useCallback, useEffect } from "react";
import type { MetaFunction } from "@remix-run/node";
import { toast } from "sonner";
import MainLayout from "~/components/templates/MainLayout";
import ControlPanel from "~/components/organisms/ControlPanel";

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
  const [health, setHealth] = useState<HealthData | null>(null);
  const [stats, setStats] = useState<StatsData | null>(null);
  const [queueStats, setQueueStats] = useState<QueueStats | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [loading, setLoading] = useState(true);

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

  // Check health status
  const checkHealth = useCallback(async (silent = false) => {
    try {
      const response = await fetch("/api/health");
      const data = await response.json();
      
      // Update health only if it changed or if it's the first time
      setHealth((prev) => {
        if (!silent || JSON.stringify(prev) !== JSON.stringify(data)) {
          if (data.overall === "healthy" && (!prev || prev.overall !== "healthy")) {
            addLog("Todos os serviços estão operacionais", "success");
          } else if (data.overall !== "healthy" && (!prev || prev.overall === "healthy")) {
            addLog("Alguns serviços estão indisponíveis", "warning");
          }
        }
        return data;
      });
    } catch (error) {
      console.error("Health check failed:", error);
      if (!silent) {
        addLog("Falha ao verificar status dos serviços", "error");
        toast.error("Erro ao verificar status dos serviços");
      }
    }
  }, [addLog]);

  // Get queue statistics
  const getQueueStats = useCallback(async (silent = false) => {
    try {
      const response = await fetch("/api/queue/stats");
      const data = await response.json();
      setQueueStats(data);
      
      if (!silent) {
        addLog(
          `Fila '${data.queue_name}' possui ${data.message_count} mensagens`,
          "info"
        );
      }
    } catch (error) {
      console.error("Failed to get queue stats:", error);
      if (!silent) {
        addLog("Falha ao obter estatísticas da fila", "error");
      }
    }
  }, [addLog]);

  // Manual connection test
  const handleTestConnection = async () => {
    setIsTestingConnection(true);
    addLog("Iniciando teste de conexão manual...", "info");
    toast.info("Testando conexões...");

    try {
      addLog("Testando conexão com DigitalOcean Spaces...", "info");
      addLog("Testando conexão com RabbitMQ...", "info");

      const response = await fetch("/api/health/test", { method: "POST" });
      const data = await response.json();
      setHealth(data);

      if (data.overall === "healthy") {
        addLog(
          "✓ Teste concluído: Todas as conexões estão funcionando",
          "success"
        );
        toast.success("Conexões testadas com sucesso!");

        // Atualizar estatísticas da fila após teste bem-sucedido
        await getQueueStats();
      } else {
        addLog("✗ Teste concluído: Algumas conexões falharam", "error");
        toast.warning("Algumas conexões falharam no teste");
      }
    } catch (error) {
      console.error("Connection test failed:", error);
      addLog(
        `✗ Erro no teste de conexão: ${error instanceof Error ? error.message : "Erro desconhecido"}`,
        "error"
      );
      toast.error("Falha no teste de conexão");
    } finally {
      setIsTestingConnection(false);
    }
  };

  // Start curation scan
  const handleStartScan = async () => {
    if (health?.overall !== "healthy") {
      toast.error("Verifique as conexões dos serviços antes de iniciar");
      return;
    }

    setIsRunning(true);
    addLog("Iniciando varredura de curadoria...", "info");
    toast.info("Iniciando processamento...");

    try {
      addLog("Conectando ao DigitalOcean Spaces...", "info");
      addLog("Conectando ao RabbitMQ...", "info");

      const response = await fetch("/api/scan/start", { method: "POST" });
      const scanStats = await response.json();

      setStats(scanStats);

      if (scanStats.status === "completed") {
        addLog(`Varredura concluída com sucesso!`, "success");
        addLog(
          `Total processado: ${scanStats.total_scanned} arquivos`,
          "info"
        );
        addLog(`Imagens enviadas: ${scanStats.images_sent}`, "success");
        addLog(`Arquivos ignorados: ${scanStats.files_ignored}`, "warning");

        if (scanStats.errors > 0) {
          addLog(`Erros encontrados: ${scanStats.errors}`, "error");
        }

        toast.success(
          `Processamento concluído! ${scanStats.images_sent} imagens enviadas para a fila.`
        );

        // Atualizar estatísticas da fila após scan
        await getQueueStats();
      } else if (scanStats.status === "error") {
        addLog(
          `Erro durante a varredura: ${scanStats.error_message}`,
          "error"
        );
        toast.error("Erro durante o processamento");
      }
    } catch (error) {
      console.error("Scan failed:", error);
      addLog(
        `Erro crítico: ${error instanceof Error ? error.message : "Erro desconhecido"}`,
        "error"
      );
      toast.error("Falha ao executar a varredura");
    } finally {
      setIsRunning(false);
      addLog("Processo finalizado", "info");
    }
  };

  // Initial load - only run on client side
  useEffect(() => {
    // Skip during SSR
    if (typeof window === "undefined") return;

    const init = async () => {
      setLoading(true);
      addLog("Inicializando dashboard...", "info");
      await checkHealth();
      await getQueueStats();
      setLoading(false);
    };

    init();

    // Polling for real-time updates
    const interval = setInterval(() => {
      checkHealth(true);
      getQueueStats(true);
    }, 10000); // Every 10 seconds

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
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
        health={health}
        stats={stats}
        queueStats={queueStats}
        logs={logs}
        onStartScan={handleStartScan}
        onTestConnection={handleTestConnection}
        isRunning={isRunning}
        isTestingConnection={isTestingConnection}
      />
    </MainLayout>
  );
}
