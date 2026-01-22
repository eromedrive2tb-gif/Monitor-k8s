import React from 'react';
import JobControl from '../molecules/JobControl';
import InfrastructurePanel from './InfrastructurePanel';
import StatsDashboard from './StatsDashboard';
import LiveLogViewer from './LiveLogViewer';

const ControlPanel = ({ health, stats, queueStats, logs, onStartScan, onTestConnection, isRunning, isTestingConnection }) => {
  const canStart = health?.s3?.status === 'connected' && health?.rabbitmq?.status === 'connected';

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
};

export default ControlPanel;