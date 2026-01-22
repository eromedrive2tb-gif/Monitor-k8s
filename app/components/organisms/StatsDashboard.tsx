import StatGroup from "~/components/molecules/StatGroup";
import { Image, FileX, Scan, AlertTriangle, MessageCircle } from "lucide-react";

interface StatsData {
  total_scanned?: number;
  images_sent?: number;
  files_ignored?: number;
  errors?: number;
  ignored_reasons?: {
    directory?: number;
    contains_banner?: number;
    invalid_extension?: number;
  };
}

interface QueueStats {
  message_count?: number;
}

interface StatsDashboardProps {
  stats: StatsData | null;
  queueStats: QueueStats | null;
}

export default function StatsDashboard({
  stats,
  queueStats,
}: StatsDashboardProps) {
  const metrics = [
    {
      label: "Total Escaneado",
      value: stats?.total_scanned || 0,
      icon: Scan,
      color: "blue" as const,
    },
    {
      label: "Imagens Enviadas para IA",
      value: stats?.images_sent || 0,
      icon: Image,
      color: "green" as const,
    },
    {
      label: "Arquivos Ignorados",
      value: stats?.files_ignored || 0,
      icon: FileX,
      color: "yellow" as const,
    },
    {
      label: "Mensagens na Fila",
      value: queueStats?.message_count || 0,
      icon: MessageCircle,
      color: "purple" as const,
    },
    {
      label: "Erros",
      value: stats?.errors || 0,
      icon: AlertTriangle,
      color: "red" as const,
    },
  ];

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white">
        Estatísticas de Processamento
      </h2>
      <StatGroup stats={metrics} />

      {stats?.ignored_reasons && (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="bg-gray-900/50 border border-gray-800 rounded-lg p-4">
            <p className="text-sm text-gray-400 mb-1">Diretórios</p>
            <p className="text-2xl font-bold text-white">
              {stats.ignored_reasons.directory || 0}
            </p>
          </div>
          <div className="bg-gray-900/50 border border-gray-800 rounded-lg p-4">
            <p className="text-sm text-gray-400 mb-1">Contém &apos;banner&apos;</p>
            <p className="text-2xl font-bold text-white">
              {stats.ignored_reasons.contains_banner || 0}
            </p>
          </div>
          <div className="bg-gray-900/50 border border-gray-800 rounded-lg p-4">
            <p className="text-sm text-gray-400 mb-1">Extensão Inválida</p>
            <p className="text-2xl font-bold text-white">
              {stats.ignored_reasons.invalid_extension || 0}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
