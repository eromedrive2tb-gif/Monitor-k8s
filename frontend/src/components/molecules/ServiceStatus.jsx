import React from 'react';
import { Card } from '@/components/ui/card';
import StatusBadge from '../atoms/StatusBadge';

const ServiceStatus = ({ icon: Icon, serviceName, status, description }) => {
  return (
    <Card className="bg-gray-900/50 border-gray-800 p-5 backdrop-blur-sm">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-lg ${
            status === 'connected' ? 'bg-emerald-600/20 text-emerald-400' : 'bg-red-600/20 text-red-400'
          }`}>
            <Icon className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white mb-1">{serviceName}</h3>
            <p className="text-sm text-gray-400">{description}</p>
          </div>
        </div>
        <StatusBadge status={status} />
      </div>
    </Card>
  );
};

export default ServiceStatus;