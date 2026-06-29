import React, { memo } from 'react';
import { useDashboard, useUserSession } from '../context/contexts';
import { useRenderCount } from '../hooks/useRenderCount';

function UserSessionView({ session }) {
  const renderCount = useRenderCount('UserSessionPanel');

  return (
    <div className="panel sub-panel session-panel">
      <div className="panel-header">
        <h3>👤 User Session</h3>
        <span className="badge render-badge">Render: {renderCount}</span>
      </div>
      <div className="panel-body">
        <div className="user-profile">
          <div className="avatar">👤</div>
          <div className="user-info">
            <span className="username highlight">{session.userName}</span>
            <span className={`badge role-badge role-${session.role.toLowerCase()}`}>
              {session.role}
            </span>
          </div>
        </div>
        <div className="quota-container">
          <span className="quota-label">API Quota Usage: {session.quotaUsage}%</span>
          <div className="progress-bar-bg">
            <div className="progress-bar-fill" style={{ width: `${session.quotaUsage}%` }}></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export const UserSessionPanelBefore = memo(function UserSessionPanelBefore() {
  const { session } = useDashboard();
  return <UserSessionView session={session} />;
});

export const UserSessionPanelAfter = memo(function UserSessionPanelAfter() {
  const { session } = useUserSession();
  return <UserSessionView session={session} />;
});
