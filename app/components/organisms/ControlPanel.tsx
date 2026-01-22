import JobControl from "~/components/molecules/JobControl";
import InfrastructurePanel from "./InfrastructurePanel";
import StatsDashboard from "./StatsDashboard";
import LiveLogViewer from "./LiveLogViewer";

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
  ignored_reasons?: {
    directory?: number;
    contains_banner?: number;
    invalid_extension?: number;
  };
}

interface QueueStats {
  message_count?: number;
}

interface LogEntry {
  timestamp: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
}

interface ControlPanelProps {
  health: HealthData | null;
  stats: StatsData | null;
  queueStats: QueueStats | null;
  logs: LogEntry[];
  onStartScan: () => void;
  onTestConnection: () => void;
  isRunning: boolean;
  isTestingConnection: boolean;
}

export default function ControlPanel({
  health,
  stats,
  queueStats,
  logs,
  onStartScan,
  onTestConnection,
  isRunning,
  isTestingConnection,
}: ControlPanelProps) {
  const canStart =
    health?.s3?.status === "connected" &&
    health?.rabbitmq?.status === "connected";

  return (
    <div className="space-y-8">
      <JobControl
        onStart={onStartScan}
        isRunning={isRunning}
        canStart={canStart}
      />

      <InfrastructurePanel
        health={health}
        onTestConnection={onTestConnection}
        isTestingConnection={isTestingConnection}
      />

      <StatsDashboard stats={stats} queueStats={queueStats} />

      <LiveLogViewer logs={logs} />
    </div>
  );
}
