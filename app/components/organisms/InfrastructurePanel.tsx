import ServiceStatus from "~/components/molecules/ServiceStatus";
import TestButton from "~/components/atoms/TestButton";
import { Database, MessageSquare } from "lucide-react";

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

interface InfrastructurePanelProps {
  health: HealthData | null;
  onTestConnection: () => void;
  isTestingConnection: boolean;
}

export default function InfrastructurePanel({
  health,
  onTestConnection,
  isTestingConnection,
}: InfrastructurePanelProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">
          Status da Infraestrutura
        </h2>
        <TestButton onClick={onTestConnection} loading={isTestingConnection} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ServiceStatus
          icon={Database}
          serviceName="DigitalOcean Spaces"
          status={
            health?.s3?.status === "connected" ? "connected" : "disconnected"
          }
          description={
            health?.s3?.bucket
              ? `Bucket: ${health.s3.bucket}`
              : "Aguardando conexão..."
          }
        />
        <ServiceStatus
          icon={MessageSquare}
          serviceName="RabbitMQ"
          status={
            health?.rabbitmq?.status === "connected"
              ? "connected"
              : "disconnected"
          }
          description={
            health?.rabbitmq?.queue
              ? `Fila: ${health.rabbitmq.queue}`
              : "Aguardando conexão..."
          }
        />
      </div>
    </div>
  );
}
