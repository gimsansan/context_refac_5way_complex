import { createContext, useContext } from 'react';

// BEFORE: God Context
export const AppDashboardContext = createContext(null);

export function useDashboard() {
  const context = useContext(AppDashboardContext);
  if (!context) {
    throw new Error('useDashboard must be used within an AppDashboardProvider');
  }
  return context;
}

// AFTER: Domain Specific Contexts
export const ProjectContext = createContext(null);
export const UserSessionContext = createContext(null);
export const ServerContext = createContext(null);

export function useProject() {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
}

export function useUserSession() {
  const context = useContext(UserSessionContext);
  if (!context) {
    throw new Error('useUserSession must be used within a UserSessionProvider');
  }
  return context;
}

export function useServer() {
  const context = useContext(ServerContext);
  if (!context) {
    throw new Error('useServer must be used within a ServerProvider');
  }
  return context;
}
