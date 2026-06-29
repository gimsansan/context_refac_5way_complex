import React, { memo } from 'react';
import { useRenderCount } from '../hooks/useRenderCount';
import { AnalyticsWidget } from './AnalyticsWidget';

function ContentAreaBase() {
  const renderCount = useRenderCount('ContentArea');

  return (
    <div className="panel content-panel nested-2">
      <div className="panel-header">
        <h3>📂 Content Area (Grandchild)</h3>
        <span className="badge render-badge">Render: {renderCount}</span>
      </div>
      <div className="panel-body">
        <p className="description">
          대시보드의 메인 본문 콘텐츠 영역입니다. <code>DashboardLayout</code> 내부에 바인딩되어 있으며, 
          하위에 최하단 위젯을 안고 있습니다.
        </p>
        <AnalyticsWidget />
      </div>
    </div>
  );
}

export const ContentAreaPlain = ContentAreaBase;
export const ContentAreaMemo = memo(ContentAreaBase);
