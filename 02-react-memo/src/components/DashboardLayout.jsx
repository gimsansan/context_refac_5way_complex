import React, { memo } from 'react';
import { useRenderCount } from '../hooks/useRenderCount';
import { ContentAreaPlain, ContentAreaMemo } from './ContentArea';

function DashboardLayoutBase({ memoChildren }) {
  const renderCount = useRenderCount('DashboardLayout');
  const ContentArea = memoChildren ? ContentAreaMemo : ContentAreaPlain;

  return (
    <div className="panel layout-panel nested-1">
      <div className="panel-header">
        <h3>⚡ Dashboard Layout (Direct Child)</h3>
        <span className="badge render-badge">Render: {renderCount}</span>
      </div>
      <div className="panel-body">
        <p className="description">
          대시보드의 기본 레이아웃 프레임 컴포넌트입니다. 부모로부터 수신한 <code>memoChildren</code> 값에 따라 
          자식 콘텐츠 컴포넌트의 variant(Plain 또는 Memo)를 선택하여 렌더링합니다.
        </p>
        <ContentArea />
      </div>
    </div>
  );
}

export const DashboardLayoutPlain = DashboardLayoutBase;
export const DashboardLayoutMemo = memo(DashboardLayoutBase);
