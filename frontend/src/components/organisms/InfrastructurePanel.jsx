import React from 'react';
import ServiceStatus from '../molecules/ServiceStatus';
import { Database, MessageSquare } from 'lucide-react';

const InfrastructurePanel = ({ health }) => {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white mb-4">Status da Infraestrutura</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ServiceStatus
          icon={Database}
          serviceName="DigitalOcean Spaces"
          status={health?.s3?.status === 'connected' ? 'connected' : 'disconnected'}
          description={health?.s3?.bucket ? `Bucket: ${health.s3.bucket}` : 'Aguardando conexão...'}
        />
        <ServiceStatus
          icon={MessageSquare}
          serviceName="RabbitMQ"
          status={health?.rabbitmq?.status === 'connected' ? 'connected' : 'disconnected'}
          description={health?.rabbitmq?.queue ? `Fila: ${health.rabbitmq.queue}` : 'Aguardando conexão...'}
        />
      </div>
    </div>
  );
};

export default InfrastructurePanel;