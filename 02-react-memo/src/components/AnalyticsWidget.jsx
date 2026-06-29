import React from 'react';
import { useRenderCount } from '../hooks/useRenderCount';

export function AnalyticsWidget() {
  const renderCount = useRenderCount('AnalyticsWidget');

  return (
    <div className="panel widget-panel nested-3">
      <div className="panel-header">
        <h4>📊 Analytics Widget (Leaf)</h4>
        <span className="badge render-badge">Render: {renderCount}</span>
      </div>
      <div className="panel-body">
        <p className="description">
          이 컴포넌트 자체에는 <code>React.memo</code>가 <strong>적용되어 있지 않습니다.</strong><br />
          그러나 상위 부모가 리렌더링을 건너뛰면(Bailout), React 트리의 성질에 의해 이 최하단 컴포넌트도 **함께 연쇄적으로 스킵**되는 것을 확인할 수 있습니다.
        </p>
        <div className="widget-preview">
          <div className="bar-chart">
            <div className="bar" style={{ height: '60%' }}></div>
            <div className="bar" style={{ height: '85%' }}></div>
            <div className="bar" style={{ height: '40%' }}></div>
            <div className="bar" style={{ height: '95%' }}></div>
          </div>
        </div>
      </div>
    </div>
  );
}
