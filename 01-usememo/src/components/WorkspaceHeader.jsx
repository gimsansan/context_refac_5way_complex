import React from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { useRenderCount } from '../hooks/useRenderCount';

export const WorkspaceHeader = React.memo(function WorkspaceHeader() {
  const renderCount = useRenderCount('WorkspaceHeader');
  const { config, updateName } = useWorkspace();

  return (
    <div className="panel header-panel">
      <div className="panel-header">
        <h3>📂 Workspace Header</h3>
        <span className="badge render-badge">Render: {renderCount}</span>
      </div>
      <div className="panel-body">
        <div className="form-group">
          <label htmlFor="workspace-name-input">Project Name</label>
          <input
            id="workspace-name-input"
            type="text"
            className="input-text"
            value={config.workspaceName}
            onChange={(e) => updateName(e.target.value)}
            placeholder="Enter workspace name"
          />
        </div>
        <div className="status-text">
          Active Project: <span className="highlight">{config.workspaceName}</span>
        </div>
      </div>
    </div>
  );
});
