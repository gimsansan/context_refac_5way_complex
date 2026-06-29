import { useMemo } from 'react';
import { 
  DeploymentContext, 
  DeploymentValueContext, 
  DeploymentActionsContext 
} from '../context/DeploymentContext';
import { DeploymentMonitorBefore, DeploymentMonitorAfter } from '../components/DeploymentMonitor';
import { DeploymentControllerBefore, DeploymentControllerAfter } from '../components/DeploymentController';

export function DeploymentProviders({ split, state, actions }) {
  // BEFORE: Combined Value (Changes reference on every progress/log update)
  const combinedValue = useMemo(() => ({
    state,
    actions
  }), [state, actions]);

  // AFTER: Actions Context value is stable (actions reference never changes)
  // Value Context value is state (frequently changes reference)
  if (!split) {
    return (
      <DeploymentContext.Provider value={combinedValue}>
        <div className="panels-container">
          <DeploymentMonitorBefore />
          <DeploymentControllerBefore />
        </div>
      </DeploymentContext.Provider>
    );
  }

  return (
    <DeploymentValueContext.Provider value={state}>
      <DeploymentActionsContext.Provider value={actions}>
        <div className="panels-container">
          <DeploymentMonitorAfter />
          <DeploymentControllerAfter />
        </div>
      </DeploymentActionsContext.Provider>
    </DeploymentValueContext.Provider>
  );
}
