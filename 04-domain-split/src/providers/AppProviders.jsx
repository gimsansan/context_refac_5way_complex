import { useMemo } from 'react';
import { 
  AppDashboardContext, 
  ProjectContext, 
  UserSessionContext, 
  ServerContext 
} from '../context/contexts';
import { ProjectPanelBefore, ProjectPanelAfter } from '../components/ProjectPanel';
import { UserSessionPanelBefore, UserSessionPanelAfter } from '../components/UserSessionPanel';
import { ServerPanelBefore, ServerPanelAfter } from '../components/ServerPanel';

export function AppProviders({ split, project, session, server }) {
  // BEFORE: God Context Value
  const appValue = useMemo(() => ({
    project,
    session,
    server
  }), [project, session, server]);

  // AFTER: Split Domain Context Values
  const projectValue = useMemo(() => ({ project }), [project]);
  const sessionValue = useMemo(() => ({ session }), [session]);
  const serverValue = useMemo(() => ({ server }), [server]);

  if (!split) {
    return (
      <AppDashboardContext.Provider value={appValue}>
        <div className="panels-container">
          <ProjectPanelBefore />
          <UserSessionPanelBefore />
          <ServerPanelBefore />
        </div>
      </AppDashboardContext.Provider>
    );
  }

  return (
    <ProjectContext.Provider value={projectValue}>
      <UserSessionContext.Provider value={sessionValue}>
        <ServerContext.Provider value={serverValue}>
          <div className="panels-container">
            <ProjectPanelAfter />
            <UserSessionPanelAfter />
            <ServerPanelAfter />
          </div>
        </ServerContext.Provider>
      </UserSessionContext.Provider>
    </ProjectContext.Provider>
  );
}
