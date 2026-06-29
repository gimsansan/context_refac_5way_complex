import { useState, useCallback, useMemo } from 'react';
import { WorkspaceContext } from './context/WorkspaceContext';
import { WorkspaceHeader } from './components/WorkspaceHeader';
import { SidebarPanel } from './components/SidebarPanel';
import { SettingsPanel } from './components/SettingsPanel';
import { useRenderCount } from './hooks/useRenderCount';

export default function App() {
  const renderCount = useRenderCount('App');
  const [unrelatedTick, setUnrelatedTick] = useState(0);
  const [useMemoEnabled, setUseMemoEnabled] = useState(false);

  const [config, setConfig] = useState({
    workspaceName: "Project Phoenix",
    layout: {
      sidebarOpen: true,
      denseMode: false,
      viewMode: "grid"
    },
    preferences: {
      notificationsEnabled: true,
      autoSave: true
    }
  });

  // ==========================================
  // AFTER: Memoized update callbacks
  // ==========================================
  const updateNameMemo = useCallback((newName) => {
    setConfig(prev => ({ ...prev, workspaceName: newName }));
  }, []);

  const toggleSidebarMemo = useCallback(() => {
    setConfig(prev => ({
      ...prev,
      layout: { ...prev.layout, sidebarOpen: !prev.layout.sidebarOpen }
    }));
  }, []);

  const toggleDenseModeMemo = useCallback(() => {
    setConfig(prev => ({
      ...prev,
      layout: { ...prev.layout, denseMode: !prev.layout.denseMode }
    }));
  }, []);

  const toggleNotificationsMemo = useCallback(() => {
    setConfig(prev => ({
      ...prev,
      preferences: { ...prev.preferences, notificationsEnabled: !prev.preferences.notificationsEnabled }
    }));
  }, []);

  // ==========================================
  // BEFORE: Inline update callbacks (recreated on every render)
  // ==========================================
  const updateNameInline = (newName) => {
    setConfig(prev => ({ ...prev, workspaceName: newName }));
  };

  const toggleSidebarInline = () => {
    setConfig(prev => ({
      ...prev,
      layout: { ...prev.layout, sidebarOpen: !prev.layout.sidebarOpen }
    }));
  };

  const toggleDenseModeInline = () => {
    setConfig(prev => ({
      ...prev,
      layout: { ...prev.layout, denseMode: !prev.layout.denseMode }
    }));
  };

  const toggleNotificationsInline = () => {
    setConfig(prev => ({
      ...prev,
      preferences: { ...prev.preferences, notificationsEnabled: !prev.preferences.notificationsEnabled }
    }));
  };

  // Determine active callbacks based on toggle
  const updateName = useMemoEnabled ? updateNameMemo : updateNameInline;
  const toggleSidebar = useMemoEnabled ? toggleSidebarMemo : toggleSidebarInline;
  const toggleDenseMode = useMemoEnabled ? toggleDenseModeMemo : toggleDenseModeInline;
  const toggleNotifications = useMemoEnabled ? toggleNotificationsMemo : toggleNotificationsInline;

  // BEFORE context value (Inline object)
  const inlineContextValue = {
    config,
    updateName,
    toggleSidebar,
    toggleDenseMode,
    toggleNotifications
  };

  // AFTER context value (useMemo stabilized object)
  const memoizedContextValue = useMemo(() => ({
    config,
    updateName,
    toggleSidebar,
    toggleDenseMode,
    toggleNotifications
  }), [config, updateName, toggleSidebar, toggleDenseMode, toggleNotifications]);

  // Select context value
  const contextValue = useMemoEnabled ? memoizedContextValue : inlineContextValue;

  return (
    <div>
      <header className="app-header">
        <h1 className="app-title">01-usememo: Context Value 참조 안정화</h1>
        <p className="app-subtitle">
          이 실무형 예시는 복합 Workspace 설정 객체와 다수 콜백을 단일 Context로 전달할 때, 
          <code>useMemo</code>를 사용한 참조 보존 유무에 따라 성능상 어떤 영향이 가는지 보여줍니다.
        </p>
        
        <div className="mode-toggle-container">
          <button 
            className={`mode-btn ${!useMemoEnabled ? 'active-before' : ''}`}
            onClick={() => setUseMemoEnabled(false)}
          >
            BEFORE (인라인 값 제공)
          </button>
          <button 
            className={`mode-btn ${useMemoEnabled ? 'active-after' : ''}`}
            onClick={() => setUseMemoEnabled(true)}
          >
            AFTER (useMemo 적용)
          </button>
        </div>
      </header>

      <main className="dashboard-grid">
        {/* App Controller / Parent State Panel */}
        <section className="panel controller-panel">
          <div className="panel-header">
            <h3>🖥️ App Parent Component</h3>
            <span className="badge render-badge">Render: {renderCount}</span>
          </div>
          <div className="panel-body">
            <div className="controller-layout">
              <div className="controller-info">
                <p>
                  이곳은 Context의 부모 컴포넌트인 <strong>App</strong>입니다. 
                  아래 버튼을 누르면 설정(config)과 무관한 <code>unrelatedTick</code> 상태를 변경하여 
                  App의 리렌더링을 의도적으로 유발합니다.
                </p>
                {useMemoEnabled ? (
                  <div className="hint-box after-mode">
                    <strong>💡 AFTER 모드 동작 예측:</strong><br />
                    App이 리렌더링되어도, <code>useMemo</code>와 <code>useCallback</code>이 contextValue의 참조를 동일하게 유지합니다. 
                    따라서 하단의 자식 컴포넌트들(React.memo 적용됨)의 Render 카운트 배지가 **올라가지 않아야 합니다.**
                  </div>
                ) : (
                  <div className="hint-box before-mode">
                    <strong>⚠️ BEFORE 모드 동작 예측:</strong><br />
                    App이 리렌더링될 때마다 contextValue 객체가 새로 생성되어 참조가 바뀝니다. 
                    이로 인해 하단의 자식 컴포넌트들은 자신들이 가진 값에 변화가 없더라도 **모두 강제로 리렌더링(배지 카운트 증가)**됩니다.
                  </div>
                )}
              </div>
              <div className="controller-actions">
                <button className="btn btn-primary" onClick={() => setUnrelatedTick(t => t + 1)}>
                  무관한 부모 리렌더 유발 (+{unrelatedTick})
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Context Provider and Consumer Panels */}
        <WorkspaceContext.Provider value={contextValue}>
          <WorkspaceHeader />
          <SidebarPanel />
          <SettingsPanel />
        </WorkspaceContext.Provider>

        {/* State Inspector */}
        <section className="panel state-panel">
          <div className="panel-header">
            <h3>🔍 Current Config State (JSON Inspector)</h3>
          </div>
          <div className="panel-body">
            <pre className="json-render">
              {JSON.stringify(config, null, 2)}
            </pre>
          </div>
        </section>
      </main>
    </div>
  );
}
