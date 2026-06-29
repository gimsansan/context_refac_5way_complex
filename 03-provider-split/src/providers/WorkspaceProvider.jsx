import { useState, useMemo, useCallback } from 'react';
import { WorkspaceContext } from '../context/WorkspaceContext';

export function WorkspaceProvider({ children }) {
  const [workspaces, setWorkspaces] = useState([
    { id: 'ws-phoenix', name: 'Project Phoenix 🔥', role: 'Owner', plan: 'pro' },
    { id: 'ws-delta', name: 'Delta Beta Test 🧪', role: 'Collaborator', plan: 'free' },
    { id: 'ws-personal', name: 'Personal Sandbox 💻', role: 'Owner', plan: 'free' }
  ]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState('ws-phoenix');

  // Find active workspace
  const activeWorkspace = useMemo(() => {
    return workspaces.find(w => w.id === activeWorkspaceId) || workspaces[0];
  }, [workspaces, activeWorkspaceId]);

  // Compute active features list based on the active workspace plan
  const activeFeatures = useMemo(() => {
    if (activeWorkspace.plan === 'pro') {
      return ['Kanban Board', 'Analytics Reports', 'Unlimited Members', 'API Integrations'];
    }
    return ['Kanban Board', 'Basic Filters (Free)'];
  }, [activeWorkspace.plan]);

  // Actions
  const switchWorkspace = useCallback((id) => {
    setActiveWorkspaceId(id);
  }, []);

  const upgradePlan = useCallback(() => {
    setWorkspaces(prev => prev.map(w => {
      if (w.id === activeWorkspaceId) {
        return { ...w, plan: 'pro' };
      }
      return w;
    }));
  }, [activeWorkspaceId]);

  // Memoize Provider Value
  const contextValue = useMemo(() => ({
    config: activeWorkspace,
    workspaces,
    activeFeatures,
    switchWorkspace,
    upgradePlan
  }), [activeWorkspace, workspaces, activeFeatures, switchWorkspace, upgradePlan]);

  return (
    <WorkspaceContext.Provider value={contextValue}>
      <div 
        className="workspace-wrapper"
        data-plan={activeWorkspace.plan} 
        data-role={activeWorkspace.role.toLowerCase()}
      >
        {children}
      </div>
    </WorkspaceContext.Provider>
  );
}
