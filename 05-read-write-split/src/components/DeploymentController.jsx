import React, { memo } from 'react';
import { useDeployment, useDeploymentActions } from '../context/DeploymentContext';
import { useRenderCount } from '../hooks/useRenderCount';

function DeploymentControllerView({ actions }) {
  const renderCount = useRenderCount('DeploymentController');

  return (
    <div className="panel sub-panel controller-panel-sub">
      <div className="panel-header">
        <h3>⚙️ Controller Actions (Writer)</h3>
        <span className="badge render-badge">Render: {renderCount}</span>
      </div>
      <div className="panel-body">
        <p className="description">
          배포를 제어하는 액션 스위치들입니다. 이 컴포넌트는 내부 상태값(진척도 등)을 전혀 **읽지 않고 오직 트리거 함수만 호출**합니다.
        </p>
        <div className="action-buttons-grid">
          <button className="btn btn-deploy" onClick={actions.startDeploy}>
            ⚡ Deploy Now
          </button>
          <button className="btn btn-secondary btn-cancel" onClick={actions.cancelDeploy}>
            🛑 Cancel Deploy
          </button>
          <button className="btn btn-secondary btn-clear" onClick={actions.clearLogs}>
            🧹 Clear Logs
          </button>
        </div>
      </div>
    </div>
  );
}

export const DeploymentControllerBefore = memo(function DeploymentControllerBefore() {
  const { actions } = useDeployment();
  return <DeploymentControllerView actions={actions} />;
});

export const DeploymentControllerAfter = memo(function DeploymentControllerAfter() {
  const actions = useDeploymentActions();
  return <DeploymentControllerView actions={actions} />;
});
