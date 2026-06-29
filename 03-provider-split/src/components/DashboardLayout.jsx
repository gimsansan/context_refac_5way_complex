import { useWorkspace } from '../context/WorkspaceContext';

export function DashboardLayout() {
  const { config, workspaces, activeFeatures, switchWorkspace, upgradePlan } = useWorkspace();

  return (
    <div className="panel dashboard-layout">
      <div className="panel-header">
        <h2>🛠️ Dashboard Workspace</h2>
        <div className="meta-badges">
          <span className={`badge role-badge role-${config.role.toLowerCase()}`}>
            {config.role}
          </span>
          <span className={`badge plan-badge plan-${config.plan}`}>
            {config.plan.toUpperCase()} PLAN
          </span>
        </div>
      </div>

      <div className="panel-body">
        <div className="control-row">
          <div className="form-group select-group">
            <label htmlFor="workspace-select">Active Workspace</label>
            <select 
              id="workspace-select" 
              className="select-box"
              value={config.id} 
              onChange={(e) => switchWorkspace(e.target.value)}
            >
              {workspaces.map(ws => (
                <option key={ws.id} value={ws.id}>
                  {ws.name} ({ws.role} - {ws.plan.toUpperCase()})
                </option>
              ))}
            </select>
          </div>

          <div className="action-group">
            {config.plan === 'free' ? (
              <button className="btn btn-upgrade" onClick={upgradePlan}>
                🚀 Upgrade Workspace to Pro
              </button>
            ) : (
              <span className="premium-status">
                ✨ Pro Member Benefits Unlocked
              </span>
            )}
          </div>
        </div>

        <div className="features-section">
          <h4>🔐 Enabled Features ({activeFeatures.length})</h4>
          <ul className="features-list">
            {activeFeatures.map((feature, idx) => (
              <li key={idx} className="feature-item">
                ✅ {feature}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
