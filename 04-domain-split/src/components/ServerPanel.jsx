import React, { memo } from 'react';
import { useDashboard, useServer } from '../context/contexts';
import { useRenderCount } from '../hooks/useRenderCount';

function ServerView({ server }) {
  const renderCount = useRenderCount('ServerPanel');

  return (
    <div className="panel sub-panel server-panel">
      <div className="panel-header">
        <h3>⚡ Server Monitor</h3>
        <span className="badge render-badge">Render: {renderCount}</span>
      </div>
      <div className="panel-body">
        <div className="field-group">
          <span className="field-label">Region</span>
          <span className="field-value highlight">{server.region}</span>
        </div>
        <div className="field-group">
          <span className="field-label">CPU Load</span>
          <span className="field-value cpu-load-text">{server.cpuLoad}%</span>
          <div className="progress-bar-bg">
            <div 
              className={`progress-bar-fill load-${server.cpuLoad > 80 ? 'danger' : 'normal'}`} 
              style={{ width: `${server.cpuLoad}%` }}
            ></div>
          </div>
        </div>
        <div className="field-group">
          <span className="field-label">Health Status</span>
          <span className={`status-dot status-${server.healthStatus}`}></span>
          <span className="status-label">{server.healthStatus.toUpperCase()}</span>
        </div>
      </div>
    </div>
  );
}

export const ServerPanelBefore = memo(function ServerPanelBefore() {
  const { server } = useDashboard();
  return <ServerView server={server} />;
});

export const ServerPanelAfter = memo(function ServerPanelAfter() {
  const { server } = useServer();
  return <ServerView server={server} />;
});
