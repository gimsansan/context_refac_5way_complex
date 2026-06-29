import React from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { useRenderCount } from '../hooks/useRenderCount';

export const SidebarPanel = React.memo(function SidebarPanel() {
  const renderCount = useRenderCount('SidebarPanel');
  const { config, toggleSidebar } = useWorkspace();

  return (
    <div className={`panel sidebar-panel ${config.layout.sidebarOpen ? 'open' : 'collapsed'}`}>
      <div className="panel-header">
        <h3>⚡ Sidebar Panel</h3>
        <span className="badge render-badge">Render: {renderCount}</span>
      </div>
      <div className="panel-body">
        <p>Sidebar Status: <strong>{config.layout.sidebarOpen ? 'Expanded (Visible)' : 'Collapsed (Hidden)'}</strong></p>
        <button className="btn btn-primary" onClick={toggleSidebar}>
          {config.layout.sidebarOpen ? 'Collapse Sidebar' : 'Expand Sidebar'}
        </button>
      </div>
    </div>
  );
});
