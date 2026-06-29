import { createContext, useContext } from 'react';

// BEFORE: Combined Context
export const DeploymentContext = createContext(null);

export function useDeployment() {
  const context = useContext(DeploymentContext);
  if (!context) {
    throw new Error('useDeployment must be used within a DeploymentProvider');
  }
  return context;
}

// AFTER: Split Value and Actions Contexts
export const DeploymentValueContext = createContext(null);
export const DeploymentActionsContext = createContext(null);

export function useDeploymentValue() {
  const context = useContext(DeploymentValueContext);
  if (!context) {
    throw new Error('useDeploymentValue must be used within a DeploymentValueProvider');
  }
  return context;
}

export function useDeploymentActions() {
  const context = useContext(DeploymentActionsContext);
  if (!context) {
    throw new Error('useDeploymentActions must be used within a DeploymentActionsProvider');
  }
  return context;
}
