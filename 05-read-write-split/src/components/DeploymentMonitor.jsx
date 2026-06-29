import React, { memo } from 'react';
import { useDeployment, useDeploymentValue } from '../context/DeploymentContext';
import { useRenderCount } from '../hooks/useRenderCount';

function DeploymentMonitorView({ state }) {
  const renderCount = useRenderCount('DeploymentMonitor');

  return (
    <div className="panel sub-panel monitor-panel">
      <div className="panel-header">
        <h3>📊 Deployment Monitor (Reader)</h3>
        <span className="badge render-badge">Render: {renderCount}</span>
      </div>
      <div className="panel-body">
        <div className="status-row">
          <span className="label">Console Status:</span>
          <span className={`badge status-badge status-${state.status}`}>
            {state.status.toUpperCase()}
          </span>
        </div>

        <div className="progress-row">
          <div className="progress-labels">
            <span>Job Progress</span>
            <span>{state.progress}%</span>
          </div>
          <div className="progress-bar-bg">
            <div 
              className="progress-bar-fill" 
              style={{ width: `${state.progress}%` }}
            ></div>
          </div>
        </div>

        <div className="terminal-section">
          <div className="terminal-header">💻 Console Logs</div>
          <div className="terminal-body">
            {state.logs.length === 0 ? (
              <span className="text-muted">Terminal idle. Waiting for build job...</span>
            ) : (
              state.logs.map((log, idx) => (
                <div key={idx} className="terminal-line">
                  <span className="log-arrow">&gt;</span> {log}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export const DeploymentMonitorBefore = memo(function DeploymentMonitorBefore() {
  const { state } = useDeployment();
  return <DeploymentMonitorView state={state} />;
});

export const DeploymentMonitorAfter = memo(function DeploymentMonitorAfter() {
  const state = useDeploymentValue();
  return <DeploymentMonitorView state={state} />;
});
