import React from 'react';
import { Badge } from '@/components/ui/badge';

const StatusBadge = ({ status, className = '' }) => {
  const variants = {
    idle: { variant: 'secondary', text: 'Inativo', className: 'bg-gray-700 text-gray-300' },
    processing: { variant: 'default', text: 'Processando', className: 'bg-blue-600 text-white animate-pulse' },
    success: { variant: 'default', text: 'Sucesso', className: 'bg-green-600 text-white' },
    error: { variant: 'destructive', text: 'Erro', className: 'bg-red-600 text-white' },
    connected: { variant: 'default', text: 'Conectado', className: 'bg-emerald-600 text-white' },
    disconnected: { variant: 'destructive', text: 'Desconectado', className: 'bg-red-600 text-white' },
    running: { variant: 'default', text: 'Em Execução', className: 'bg-blue-600 text-white' },
    completed: { variant: 'default', text: 'Concluído', className: 'bg-green-600 text-white' },
  };

  const config = variants[status] || variants.idle;

  return (
    <Badge className={`${config.className} ${className}`}>
      {config.text}
    </Badge>
  );
};

export default StatusBadge;