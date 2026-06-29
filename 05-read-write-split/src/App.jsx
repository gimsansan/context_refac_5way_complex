import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { DeploymentProviders } from './providers/DeploymentProviders';
import { useRenderCount } from './hooks/useRenderCount';

export default function App() {
  const renderCount = useRenderCount('App');
  const [split, setSplit] = useState(false);

  const [deployState, setDeployState] = useState({
    status: 'idle', // 'idle' | 'building' | 'success'
    progress: 0,
    logs: []
  });

  const intervalRef = useRef(null);

  // Clean up interval on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  // Stable Actions (Callbacks) - dependencies are empty arrays []
  const startDeploy = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    
    setDeployState({
      status: 'building',
      progress: 0,
      logs: ['[Init] Deployment job initialized...', '[1/5] Pulling Git branch main...']
    });

    let currentProgress = 0;
    intervalRef.current = setInterval(() => {
      currentProgress += 20;
      
      setDeployState(prev => {
        const nextLogs = [...prev.logs];
        if (currentProgress === 20) nextLogs.push('[2/5] Installing npm dependencies...');
        else if (currentProgress === 40) nextLogs.push('[3/5] Running production bundle compiler...');
        else if (currentProgress === 60) nextLogs.push('[4/5] Executing automated testing suites...');
        else if (currentProgress === 80) nextLogs.push('[5/5] Deploying build artifacts to edge network...');
        else if (currentProgress === 100) {
          nextLogs.push('🎉 Deployment successful! Live URL ready.');
          clearInterval(intervalRef.current);
        }

        return {
          status: currentProgress === 100 ? 'success' : 'building',
          progress: currentProgress,
          logs: nextLogs
        };
      });
    }, 700);
  }, []);

  const cancelDeploy = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setDeployState(prev => ({
      status: 'idle',
      progress: 0,
      logs: [...prev.logs, '🛑 Deployment cancelled by user.']
    }));
  }, []);

  const clearLogs = useCallback(() => {
    setDeployState(prev => ({
      ...prev,
      logs: []
    }));
  }, []);

  // Wrap actions in a stable object reference
  const actions = useMemo(() => ({
    startDeploy,
    cancelDeploy,
    clearLogs
  }), [startDeploy, cancelDeploy, clearLogs]);

  return (
    <div>
      <header className="app-header">
        <h1 className="app-title">05-read-write-split: Context Read/Write Splitting</h1>
        <p className="app-subtitle">
          이 실무형 예시는 실시간 배포 진척도와 로그가 0.7초 주기로 빈번하게 갱신될 때, 
          읽기 Context(상태값)와 쓰기 Context(액션)를 분할함으로써 조작 패널의 불필요 리렌더링을 완전히 차단하는 과정을 보여줍니다.
        </p>

        <div className="mode-toggle-container">
          <button 
            className={`mode-btn ${!split ? 'active-before' : ''}`}
            onClick={() => setSplit(false)}
          >
            BEFORE (통합 Context 1개)
          </button>
          <button 
            className={`mode-btn ${split ? 'active-after' : ''}`}
            onClick={() => setSplit(true)}
          >
            AFTER (읽기 / 쓰기 Context 분리)
          </button>
        </div>
      </header>

      <main>
        {/* App Controller / Parent info Panel */}
        <section className="panel controller-panel-main">
          <div className="panel-header">
            <h3>🖥️ DevOps Deployment Console</h3>
            <span className="badge render-badge">Render: {renderCount}</span>
          </div>
          <div className="panel-body">
            <div className="controller-layout">
              <div className="controller-info">
                <p>
                  이곳은 부모인 <strong>App</strong> 영역입니다. 
                  우측의 `Deploy Now` 버튼을 누르면 0.7초 간격으로 배포 진행 상태와 로그가 갱신되어 App의 리렌더링을 강제합니다.
                </p>
                {split ? (
                  <div className="hint-box after-mode">
                    <strong>💡 AFTER 모드 동작 예측 (Bailout 최적화):</strong><br />
                    상태 값(`state`)과 변경 콜백(`actions`)의 Context가 완전히 분리되었습니다. 
                    배포가 돌며 진척도가 올라갈 때, 모니터(Monitor)의 배지는 상승하지만 조작부(Controller)의 배지는 **최초 `1`에서 정지해 있어야 합니다.**
                  </div>
                ) : (
                  <div className="hint-box before-mode">
                    <strong>⚠️ BEFORE 모드 동작 예측 (불필요 렌더):</strong><br />
                    상태값과 함수가 한 Context 묶음으로 전송됩니다. 배포 중 progress 틱이 찍힐 때마다 
                    값 수정을 하지 않는 조작부(Controller) 패널까지 **모니터와 동일한 주기로 불필요하게 동반 리렌더링**됩니다.
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Providers and Panels */}
        <DeploymentProviders 
          split={split} 
          state={deployState} 
          actions={actions} 
        />
      </main>
    </div>
  );
}
