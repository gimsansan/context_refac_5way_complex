import { WorkspaceProvider } from './providers/WorkspaceProvider';
import { DashboardLayout } from './components/DashboardLayout';

export default function App() {
  return (
    <div>
      <header className="app-header">
        <h1 className="app-title">03-provider-split: Responsibility Separation</h1>
        <p className="app-subtitle">
          이 예제는 복잡한 워크스페이스 세션 로직을 전용 Provider(<code>WorkspaceProvider.jsx</code>)로 캡슐화하여 
          App 컴포넌트의 가독성을 비우고, 구조적인 유지보수성을 극대화하는 리팩터링 관례를 학습합니다.
        </p>
      </header>

      <main>
        {/* Architectural File Tree Comparison Panel */}
        <section className="panel comparison-panel">
          <div className="panel-header">
            <h3>📂 리팩터링 파일 구조 비교 (Architecture Comparison)</h3>
          </div>
          <div className="panel-body">
            <div className="comparison-container">
              {/* BEFORE */}
              <div className="file-card before">
                <h4>
                  <span>BEFORE (App에 몰아넣기)</span>
                  <span className="file-tag">Monolithic</span>
                </h4>
                <div className="file-tree">
                  <div>📁 src/</div>
                  <div className="tree-file main-target">📄 App.jsx</div>
                  <span className="tree-details">↳ useState(workspaces, activeId) 소유</span>
                  <span className="tree-details">↳ switchWorkspace, upgradePlan 로직 구현</span>
                  <span className="tree-details">↳ WorkspaceContext.Provider 정의</span>
                  <span className="tree-details">↳ data-plan 래핑 및 layout 렌더링</span>
                  <div className="tree-file">📄 main.jsx</div>
                </div>
              </div>

              {/* AFTER */}
              <div className="file-card after">
                <h4>
                  <span>AFTER (현재 구조: 역할별 4파일 분할)</span>
                  <span className="file-tag">Decoupled</span>
                </h4>
                <div className="file-tree">
                  <div>📁 src/</div>
                  <div className="tree-file main-target">📄 App.jsx <span style={{color: 'var(--text-muted)'}}>(로직 없음 - 선언적 조립)</span></div>
                  <div className="tree-folder">📁 context/</div>
                  <div className="tree-file">📄 WorkspaceContext.jsx <span style={{color: 'var(--text-muted)'}}>(계약 및 훅)</span></div>
                  <div className="tree-folder">📁 providers/</div>
                  <div className="tree-file">📄 WorkspaceProvider.jsx <span style={{color: 'var(--text-muted)'}}>(상태·가공·스타일링 래퍼)</span></div>
                  <div className="tree-folder">📁 components/</div>
                  <div className="tree-file">📄 DashboardLayout.jsx <span style={{color: 'var(--text-muted)'}}>(순수 UI 소비)</span></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Working Workspace Demo Area */}
        <WorkspaceProvider>
          <DashboardLayout />
        </WorkspaceProvider>
      </main>
    </div>
  );
}
