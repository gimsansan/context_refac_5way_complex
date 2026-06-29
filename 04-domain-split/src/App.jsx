import { useState, useCallback } from 'react';
import { AppProviders } from './providers/AppProviders';

export default function App() {
  const [split, setSplit] = useState(false);

  // Domain A: Project Configuration
  const [project, setProject] = useState({
    name: 'Phoenix API 🚀',
    visibility: 'public',
    repositoryUrl: 'github.com/phoenix-ops/api'
  });

  // Domain B: User Session
  const [session, setSession] = useState({
    userName: 'Sarah Jenkins 💻',
    role: 'Developer',
    quotaUsage: 45
  });

  // Domain C: Server Live Monitor
  const [server, setServer] = useState({
    region: 'us-east-1 (N. Virginia)',
    cpuLoad: 28,
    healthStatus: 'healthy'
  });

  // Handlers for independent domain updates
  const changeProject = useCallback(() => {
    setProject(p => ({
      ...p,
      visibility: p.visibility === 'public' ? 'private' : 'public'
    }));
  }, []);

  const changeSession = useCallback(() => {
    setSession(s => ({
      ...s,
      quotaUsage: s.quotaUsage >= 80 ? 15 : s.quotaUsage + 15
    }));
  }, []);

  const changeServer = useCallback(() => {
    setServer(s => {
      const nextLoad = s.cpuLoad >= 80 ? 25 : s.cpuLoad + 30;
      return {
        ...s,
        cpuLoad: nextLoad,
        healthStatus: nextLoad > 80 ? 'warning' : 'healthy'
      };
    });
  }, []);

  return (
    <div>
      <header className="app-header">
        <h1 className="app-title">04-domain-split: Context Granularity</h1>
        <p className="app-subtitle">
          이 실무형 예시는 세 가지 무관한 도메인(Project, Session, Server)의 상태를 하나의 통합 Context로 보낼 때와, 
          도메인별로 개별 Context를 쪼갰을 때의 리렌더링 전파 범위를 시각적으로 대조하여 학습합니다.
        </p>

        <div className="mode-toggle-container">
          <button 
            className={`mode-btn ${!split ? 'active-before' : ''}`}
            onClick={() => setSplit(false)}
          >
            BEFORE (God Context 1개)
          </button>
          <button 
            className={`mode-btn ${split ? 'active-after' : ''}`}
            onClick={() => setSplit(true)}
          >
            AFTER (도메인별 3개 Context)
          </button>
        </div>
      </header>

      <main>
        {/* App Controller / Parent State Trigger Panel */}
        <section className="panel controller-panel">
          <div className="panel-header">
            <h3>🖥️ DevOps Controller Panel</h3>
          </div>
          <div className="panel-body">
            <div className="controller-layout">
              <div className="controller-info">
                <p>
                  아래의 각 버튼은 특정 단일 도메인의 상태만 업데이트합니다. 
                  모드에 따라 무관한 옆 패널까지 불필요하게 리렌더링되는지 관찰해 보세요.
                </p>
                {split ? (
                  <div className="hint-box after-mode">
                    <strong>💡 AFTER 모드 동작 예측 (도메인별 격리):</strong><br />
                    Context가 3개로 쪼개졌습니다. 예를 들어 `Server CPU Load`를 바꾸면 오직 
                    `Server Monitor` 패널만 리렌더링되고, `Project` 및 `Session` 패널은 **정지해 있어야 합니다.**
                  </div>
                ) : (
                  <div className="hint-box before-mode">
                    <strong>⚠️ BEFORE 모드 동작 예측 (God Context 낭비):</strong><br />
                    세 패널이 하나의 `AppContext`를 구독합니다. 단 하나의 상태만 업데이트해도, 
                    전체 value 객체 참조가 재생성되므로 **세 패널 모두 동시에 강제 리렌더링**됩니다.
                  </div>
                )}
              </div>
              <div className="controller-actions">
                <button className="btn btn-secondary" onClick={changeProject}>
                  Project Visibility 변경
                </button>
                <button className="btn btn-secondary" onClick={changeSession}>
                  User Quota 변경
                </button>
                <button className="btn btn-primary" onClick={changeServer}>
                  Server CPU Load 갱신
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Render App Context Providers and Dashboard Panels */}
        <AppProviders 
          split={split} 
          project={project} 
          session={session} 
          server={server} 
        />
      </main>
    </div>
  );
}
