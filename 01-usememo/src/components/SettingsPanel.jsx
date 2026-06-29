import React from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { useRenderCount } from '../hooks/useRenderCount';

export const SettingsPanel = React.memo(function SettingsPanel() {
  const renderCount = useRenderCount('SettingsPanel');
  const { config, toggleDenseMode, toggleNotifications } = useWorkspace();

  return (
    <div className="panel settings-panel">
      <div className="panel-header">
        <h3>⚙️ Settings Panel</h3>
        <span className="badge render-badge">Render: {renderCount}</span>
      </div>
      <div className="panel-body">
        <div className="control-group">
          <label className="checkbox-container">
            <input
              type="checkbox"
              checked={config.layout.denseMode}
              onChange={toggleDenseMode}
            />
            <span className="checkbox-label">Dense Mode Layout</span>
          </label>
        </div>

        <div className="control-group">
          <label className="checkbox-container">
            <input
              type="checkbox"
              checked={config.preferences.notificationsEnabled}
              onChange={toggleNotifications}
            />
            <span className="checkbox-label">Enable Notifications</span>
          </label>
        </div>

        <div className="settings-summary text-muted">
          Dense: <strong>{config.layout.denseMode ? 'ON' : 'OFF'}</strong> | 
          Notifications: <strong>{config.preferences.notificationsEnabled ? 'ON' : 'OFF'}</strong>
        </div>
      </div>
    </div>
  );
});
