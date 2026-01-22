import React from 'react';
import JobControl from '../molecules/JobControl';
import InfrastructurePanel from './InfrastructurePanel';
import StatsDashboard from './StatsDashboard';
import LiveLogViewer from './LiveLogViewer';

const ControlPanel = ({ health, stats, logs, onStartScan, isRunning }) => {
  const canStart = health?.s3?.status === 'connected' && health?.rabbitmq?.status === 'connected';

  return (
    <div className="space-y-8">
      <JobControl
        onStart={onStartScan}
        isRunning={isRunning}
        canStart={canStart}
      />
      
      <InfrastructurePanel health={health} />
      
      <StatsDashboard stats={stats} />
      
      <LiveLogViewer logs={logs} />
    </div>
  );
};

export default ControlPanel;