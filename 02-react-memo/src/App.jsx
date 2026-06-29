import { useState } from 'react';
import { DashboardLayoutPlain, DashboardLayoutMemo } from './components/DashboardLayout';
import { useRenderCount } from './hooks/useRenderCount';

export default function App() {
  const renderCount = useRenderCount('App');
  const [counter, setCounter] = useState(0);
  const [memoEnabled, setMemoEnabled] = useState(false);

  // Choose the layout variant based on the toggle state
  const DashboardLayout = memoEnabled ? DashboardLayoutMemo : DashboardLayoutPlain;

  return (
    <div>
      <header className="app-header">
        <h1 className="app-title">02-react-memo: Component Props Memoization</h1>
        <p className="app-subtitle">
          이 실무형 예시는 컴포넌트 계층 트리에서 <code>React.memo</code>가 상위 컴포넌트에 적용되었을 때, 
          동일한 props 조건 하에서 하위의 전체 자식 트리 렌더링이 어떻게 연쇄적으로 생략(Bailout)되는지 보여줍니다.
        </p>

        <div className="mode-toggle-container">
          <button 
            className={`mode-btn ${!memoEnabled ? 'active-before' : ''}`}
            onClick={() => setMemoEnabled(false)}
          >
            BEFORE (memo 없음)
          </button>
          <button 
            className={`mode-btn ${memoEnabled ? 'active-after' : ''}`}
            onClick={() => setMemoEnabled(true)}
          >
            AFTER (memo 적용)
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
                  이곳은 최상위 <strong>App</strong> 컴포넌트입니다. 
                  아래 버튼을 누르면 자식의 props(<code>memoChildren</code>)와는 무관한 <code>counter</code> 상태를 변경하여 
                  App의 리렌더링을 의도적으로 유발합니다.
                </p>
                {memoEnabled ? (
                  <div className="hint-box after-mode">
                    <strong>💡 AFTER 모드 동작 예측 (Bailout 연쇄 스킵):</strong><br />
                    App이 리렌더링되어도, <code>DashboardLayout</code>이 <code>React.memo</code>로 보호되고 있으며 전달된 props가 동일합니다. 
                    따라서 <code>DashboardLayout</code>의 렌더링이 건너뛰어지고, 그 안의 <code>ContentArea</code> 및 최하단 <code>AnalyticsWidget</code>(memo 없음)까지 **전부 연쇄적으로 렌더링이 생략**됩니다.
                  </div>
                ) : (
                  <div className="hint-box before-mode">
                    <strong>⚠️ BEFORE 모드 동작 예측 (렌더링 전파):</strong><br />
                    아무런 최적화가 없으므로, App이 리렌더링되면 props가 같더라도 하위의 모든 자식 트리(<code>DashboardLayout</code> → <code>ContentArea</code> → <code>AnalyticsWidget</code>)가 **전부 리렌더링(배지 카운트 동반 증가)**됩니다.
                  </div>
                )}
              </div>
              <div className="controller-actions">
                <button className="btn btn-primary" onClick={() => setCounter(c => c + 1)}>
                  무관한 부모 리렌더 유발 (+{counter})
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Dashboard Tree Render */}
        <DashboardLayout memoChildren={memoEnabled} />
      </main>
    </div>
  );
}
