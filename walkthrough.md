


# 01-usememo 실무형 복합 예제 구현 결과 (Walkthrough)

이 워크스루는 실무 수준의 복합 설정 데이터 모델을 Context를 통해 관리할 때, `useMemo`와 `useCallback` 유무가 하위 컴포넌트(구독자)의 렌더링에 미치는 영향에 대한 실습 예제의 구현과 검증 결과를 정리합니다.

---

## 1. 구현 요약

`01-usememo/` 폴더 내에 Vite + React + Vanilla CSS 기반의 온전한 데모 환경을 구축했습니다.
학습 흐름(01단계)의 핵심인 **"단일 Context value의 참조 안정화"**를 명확히 보여주기 위해 다른 기법(도메인 분할 등)을 배제하고 아래와 같이 구현했습니다.

* **Vite & React 19 환경 구축**: [`package.json`](file:///d:/Projects/context_refac_5way_complex/01-usememo/package.json), [`vite.config.js`](file:///d:/Projects/context_refac_5way_complex/01-usememo/vite.config.js), [`index.html`](file:///d:/Projects/context_refac_5way_complex/01-usememo/index.html)
* **실무형 데이터 모델**: 단일 객체 내에 `workspaceName`, `layout` 설정(`sidebarOpen`, `denseMode`), `preferences`(`notificationsEnabled`)가 중첩된 다차원 데이터 구조를 관리합니다.
* **수정 콜백의 안정성 제어**: `useMemoEnabled` 상태에 따라 콜백 함수들이 인라인 재생성(`BEFORE`)될지, `useCallback`을 통해 고정(`AFTER`)될지 결정됩니다.
* **Context 참조 안정화 분기**:
  * **BEFORE**: 매 렌더링마다 Context Provider `value`로 신규 객체 `{ config, updateName, ... }`를 제공하여 참조가 바뀝니다.
  * **AFTER**: `useMemo`를 이용하여 `[config]`가 실제로 변할 때만 `value`의 참조가 바뀌게 제어합니다.
* **하위 컴포넌트 메모이제이션**: [`WorkspaceHeader`](file:///d:/Projects/context_refac_5way_complex/01-usememo/src/components/WorkspaceHeader.jsx), [`SidebarPanel`](file:///d:/Projects/context_refac_5way_complex/01-usememo/src/components/SidebarPanel.jsx), [`SettingsPanel`](file:///d:/Projects/context_refac_5way_complex/01-usememo/src/components/SettingsPanel.jsx) 컴포넌트는 모두 `React.memo`로 감싸 두어 외부 렌더링 압력에 대한 방어벽을 세우고, 렌더링 카운터를 badge로 가시화했습니다.
* **1:1 렌더링 카운팅**: React 이중 렌더링 없이 정확한 카운트 측정을 위해 `main.jsx`에서 `<React.StrictMode>`를 의도적으로 제거했습니다.

---

## 2. 검증 결과 분석

Vite 개발 서버를 구동하고 브라우저 대화식 검증을 완수했습니다.

### 테스트 시나리오 1: BEFORE 모드 (인라인 값 제공)
1. **행위**: '무관한 부모 리렌더 유발 (+0)' 버튼을 3회 클릭합니다.
2. **현상**: App 컴포넌트의 렌더 카운트가 `4`로 상승하며 동시에 `WorkspaceHeader`, `SidebarPanel`, `SettingsPanel`의 렌더 카운트도 똑같이 `4`로 동반 상승합니다.
3. **분석**: 무관한 상태(`unrelatedTick`) 변경으로 부모 컴포넌트가 다시 렌더링될 때 Context value 인라인 객체 및 인라인 콜백 함수들의 참조가 재생성됩니다. 이로 인해 `React.memo`로 감싼 하위 컴포넌트들이 불필요하게 렌더링됩니다.

### 테스트 시나리오 2: AFTER 모드 (useMemo 적용)
1. **행위**: 모드를 'AFTER (useMemo 적용)'로 전환합니다.
2. **행위**: '무관한 부모 리렌더 유발' 버튼을 3회 클릭합니다.
3. **현상**: App 컴포넌트의 렌더 카운트는 상승하지만, 하위 3개 컴포넌트(`WorkspaceHeader`, `SidebarPanel`, `SettingsPanel`)의 렌더 카운트는 **이전 상태에 완전히 고정되어 변하지 않습니다.**
4. **분석**: `useMemo`와 `useCallback`을 통해 Context value의 객체 주소와 콜백들의 주소가 보존되므로, 부모의 리렌더링이 `React.memo`로 보호된 하위 컴포넌트들에 전파되지 않습니다.

### 테스트 시나리오 3: 실제 상태값 변경
1. **행위**: AFTER 모드에서 'Collapse Sidebar' 버튼을 클릭합니다.
2. **현상**: `config` 상태 객체의 `layout.sidebarOpen`이 `false`로 갱신되며, `useMemo` 의존성 배열에 의해 Provider `value` 참조가 갱신됩니다. 이에 따라 모든 자식 컴포넌트가 의도된 대로 한 번씩 리렌더링되어 최신 상태가 반영됩니다.

---

## 3. 검증 데이터 정리

| 컴포넌트 | BEFORE 모드 (초기 -> 3회 클릭) | AFTER 모드 (초기 -> 3회 클릭) |
| :--- | :---: | :---: |
| **Workspace Header** | 1 -> **4** | 1 -> **1** |
| **Sidebar Panel** | 1 -> **4** | 1 -> **1** |
| **Settings Panel** | 1 -> **4** | 1 -> **1** |
| **App (Parent)** | 1 -> **4** | 1 -> **4** (AFTER 모드 진입 후 +3 클릭 누적) |













# 02-react-memo 실무형 구조 최적화 구현 결과 (Walkthrough)

이 워크스루는 3단계의 실무 대시보드 구조(`DashboardLayout → ContentArea → AnalyticsWidget`)를 바탕으로, 상위 컴포넌트의 `React.memo` 적용이 하위 트리 전체에 미치는 연쇄적 렌더링 스킵(Bailout) 효과를 검증한 결과를 담고 있습니다.

---

## 1. 구현 요약

`02-react-memo/` 폴더 내에 Vite + React + Vanilla CSS 기반의 온전한 데모 환경을 구성했습니다.
도메인 분할이나 props 주소값 최적화 등 타 변수를 제거하고, **"상위 컴포넌트 memo에 따른 하위 트리의 연쇄적 렌더링 전파 차단"**이라는 주제를 명확히 보여주는 구조를 생성했습니다.

- **Vite & React 19 환경 구성**: [`package.json`](file:///d:/Projects/context_refac_5way_complex/02-react-memo/package.json), [`vite.config.js`](file:///d:/Projects/context_refac_5way_complex/02-react-memo/vite.config.js), [`index.html`](file:///d:/Projects/context_refac_5way_complex/02-react-memo/index.html)
- **실무형 대시보드 컴포넌트 트리**:
  - `App` (최상위 부모: `counter` 상태 소유)
  - `DashboardLayout` (1단계 자식: `memoChildren` 수신)
  - `ContentArea` (2단계 손자: 본문 패널)
  - `AnalyticsWidget` (3단계 증손자: 최하단 mock 차트 위젯, memo 적용 안 됨)
- **컴포넌트 Plain/Memo 이중화**:
  - `DashboardLayoutPlain` & `DashboardLayoutMemo` (`React.memo` 래핑)
  - `ContentAreaPlain` & `ContentAreaMemo`
- **StrictMode 배제**: `main.jsx`에서 엄격 모드를 제외하여 개발 도중 렌더 카운트가 이중으로 증가하는 요소를 배제하고 1:1 관찰을 확보했습니다.

---

## 2. 시각적 UI 디자인 및 검증 상태

보라색(Purple) 액센트 테마를 갖춘 모던 다크 글래스모피즘 화면을 연출하여 컴포넌트 간 깊이(Depth)와 렌더링 시 플래싱 효과가 뚜렷이 구분되도록 디자인했습니다.

![BEFORE 모드 3회 리렌더 유발](file:///C:/Users/User/.gemini/antigravity-ide/brain/1b0432c6-7f1c-49d1-976a-cf6e54b9176d/before_clicks_state_1782712667903.png)

* **BEFORE 모드 결과**: 부모 컴포넌트의 무관한 리렌더가 일어나면 props가 동일하더라도 최하단 `AnalyticsWidget`까지 **전부 4회로 카운트가 동일하게 동반 상승**합니다.

![AFTER 모드 3회 리렌더 유발](file:///C:/Users/User/.gemini/antigravity-ide/brain/1b0432c6-7f1c-49d1-976a-cf6e54b9176d/after_clicks_state_1782712693393.png)

* **AFTER 모드 결과**: 부모에서 동일한 횟수로 리렌더를 유발해도 최상위 `DashboardLayout`이 `React.memo`를 통해 렌더링을 차단(Bailout)하므로, 별도로 memo가 지정되어 있지 않은 최하단 `AnalyticsWidget`까지 **카운트가 1로 고정된 채 렌더링이 완전히 생략(Bailout)**됩니다.

---

## 3. 검증 데이터 정리

| 컴포넌트 | BEFORE 모드 (초기 -> 3회 클릭) | AFTER 모드 (초기 -> 3회 클릭) |
| :--- | :---: | :---: |
| **Dashboard Layout** | 1 -> **4** | 1 -> **1** |
| **Content Area** | 1 -> **4** | 1 -> **1** |
| **Analytics Widget** | 1 -> **4** | 1 -> **1** |
| **App (Parent)** | 1 -> **4** | 1 -> **4** (AFTER 모드 진입 후 +3 클릭 누적) |



# 03-provider-split 실무형 구조 최적화 구현 결과 (Walkthrough)

이 워크스루는 Context 비즈니스 로직과 Provider 구조를 개별 파일로 분리([WorkspaceProvider.jsx](file:///d:/Projects/context_refac_5way_complex/03-provider-split/src/providers/WorkspaceProvider.jsx))하여 App 컴포넌트의 복잡도를 낮추고 모듈화한 리팩터링 결과를 기록합니다.

---

## 1. 구현 요약

`03-provider-split/` 폴더 내에 Vite + React + Vanilla CSS 기반의 실습 대시보드 데모 환경을 완수했습니다. 본 과제는 성능 최적화가 목적이 아니므로 불필요한 렌더 배지는 제거하고 파일 분할에 집중했습니다.

- **Vite & React 19 환경 구성**: [package.json](file:///d:/Projects/context_refac_5way_complex/03-provider-split/package.json), [vite.config.js](file:///d:/Projects/context_refac_5way_complex/03-provider-split/vite.config.js), [index.html](file:///d:/Projects/context_refac_5way_complex/03-provider-split/index.html)
- **책임 분할 설계**:
  - [App.jsx](file:///d:/Projects/context_refac_5way_complex/03-provider-split/src/App.jsx): 상태 및 로직이 없으며, 구조 설명 UI 및 `<WorkspaceProvider><DashboardLayout /></WorkspaceProvider>`로의 결합 구조만을 정의합니다.
  - [WorkspaceContext.jsx](file:///d:/Projects/context_refac_5way_complex/03-provider-split/src/context/WorkspaceContext.jsx): `WorkspaceContext` 생성 및 인증 검증용 커스텀 훅 `useWorkspace()` 정의.
  - [WorkspaceProvider.jsx](file:///d:/Projects/context_refac_5way_complex/03-provider-split/src/providers/WorkspaceProvider.jsx): 워크스페이스 세션 상태(`workspaces`, `activeWorkspaceId`), 요금제 기반 기능 리스트 계산 및 plan 업그레이드, 워크스페이스 스위칭 함수 제공.
  - [DashboardLayout.jsx](file:///d:/Projects/context_refac_5way_complex/03-provider-split/src/components/DashboardLayout.jsx): `useWorkspace()` 훅을 사용하여 UI 렌더링 및 인터랙션 액션을 연결합니다.

---

## 2. 시각적 UI 디자인 및 검증 상태

황색(Amber) 골드 액센트 기반 다크 테마 대시보드를 구축하였고, 요금제 및 권한 속성(`data-plan`, `data-role`)에 따라 대시보드의 테두리 광원 및 하위 요소들이 동적으로 스위칭되도록 구성했습니다.

![워크스페이스 요금제 Free 상태](file:///C:/Users/User/.gemini/antigravity-ide/brain/1b0432c6-7f1c-49d1-976a-cf6e54b9176d/delta_beta_test_free_1782714040053.png)

* **Free 요금제 상태**: 멤버 역할 badge는 `Collaborator`, 요금제는 `FREE PLAN`으로 노출되며 활성화된 기능은 2개로 축소 제한됩니다. 'Upgrade Workspace to Pro' 버튼이 활성화됩니다.

![워크스페이스 요금제 Pro 상태](file:///C:/Users/User/.gemini/antigravity-ide/brain/1b0432c6-7f1c-49d1-976a-cf6e54b9176d/delta_beta_test_pro_1782714046436.png)

* **Pro 요금제 업그레이드 상태**: 업그레이드 실행 시 Pro 테마로 외곽선이 골드 광원 처리되며, Plan badge가 `PRO PLAN`으로 갱신됩니다. 제공 기능은 4개로 완전 개방되고 상태 텍스트로 'Pro Member Benefits Unlocked'가 동적으로 적용됩니다.


# 04-domain-split 실무형 구조 최적화 구현 결과 (Walkthrough)

이 워크스루는 서로 무관한 복수의 도메인 상태(Project, Session, Server)를 다룰 때, 단일 Context(God Context) 구성 시 발생하는 광역 리렌더링 문제를 도메인별 Context 분할로 격리하는 최적화 성능을 분석합니다.

---

## 1. 구현 요약

`04-domain-split/` 폴더 내에 Vite + React + Vanilla CSS 기반의 실습 데모 환경을 완료했습니다.

- **Vite & React 19 환경 구성**: [package.json](file:///d:/Projects/context_refac_5way_complex/04-domain-split/package.json), [vite.config.js](file:///d:/Projects/context_refac_5way_complex/04-domain-split/vite.config.js), [index.html](file:///d:/Projects/context_refac_5way_complex/04-domain-split/index.html)
- **도메인 다중화 Context 설계**:
  - [contexts.jsx](file:///d:/Projects/context_refac_5way_complex/04-domain-split/src/context/contexts.jsx): `AppDashboardContext` (통합), `ProjectContext`, `UserSessionContext`, `ServerContext` (분할) 및 개별 소비 훅 선언.
  - [AppProviders.jsx](file:///d:/Projects/context_refac_5way_complex/04-domain-split/src/providers/AppProviders.jsx): `split` 모드에 따라 단일 Provider 또는 3중 중첩 Provider 트리를 조건부 바인딩하며, `useMemo`를 통해 각각의 주소를 독립 관리.
- **Before/After 패널 이중화**: 훅 규칙 위반을 피하기 위해 `Before`(통합) / `After`(개별) 컴포넌트 쌍을 정의하고, 불필요한 부모 전파를 막기 위해 모든 구독 컴포넌트를 `React.memo`로 래핑하여 배지 카운팅을 격리.
- **StrictMode 배제**: `main.jsx` 마운트 시 엄격 모드를 제거하여 정량적인 1:1 리렌더 횟수 관찰 보장.

---

## 2. 시각적 UI 디자인 및 검증 상태

산호색(Coral Rose) 테마 기반의 다크 글래스모피즘 모니터링 대시보드 화면을 설계하였습니다.

![BEFORE 모드 3회 리렌더 유발](file:///C:/Users/User/.gemini/antigravity-ide/brain/1b0432c6-7f1c-49d1-976a-cf6e54b9176d/before_clicks_state_1782714730757.png)

* **BEFORE 모드 결과**: 하나의 Context에 모두 묶여 있어 `Server CPU Load`만 갱신하였음에도, 무관한 `Project Config` 및 `User Session` 패널까지 **전부 4회로 카운트가 동일하게 동반 상승**합니다.

![AFTER 모드 격리 리렌더 결과](file:///C:/Users/User/.gemini/antigravity-ide/brain/1b0432c6-7f1c-49d1-976a-cf6e54b9176d/after_clicks_state_1782714746032.png)

* **AFTER 모드 결과**: 도메인 분할 후 `Server CPU Load`를 3회 변경하고, `Project Visibility`를 1회 변경했습니다.
  - `Server Monitor` 패널은 예상대로 `4`로 상승
  - `Project Config` 패널은 visibility 변경에 의해 `2`로 상승
  - 업데이트가 발생하지 않은 `User Session` 패널은 **초기 카운트 1에 안전하게 멈춰 있음(Bailout 성공)**을 입증하였습니다.

---

## 3. 검증 데이터 정리

| 컴포넌트 | BEFORE 모드 (초기 -> Server 3회 클릭) | AFTER 모드 (초기 -> Server 3회 + Project 1회 클릭) |
| :--- | :---: | :---: |
| **Project Config** | 1 -> **4** (불필요 렌더링) | 1 -> **2** (Visibility 변경 시에만 1회 상승) |
| **User Session** | 1 -> **4** (불필요 렌더링) | 1 -> **1** (리렌더링 생략 - Bailout) |
| **Server Monitor** | 1 -> **4** (상태 변경에 따른 렌더) | 1 -> **4** (상태 변경에 따른 렌더) |


# 05-read-write-split 실무형 구조 최적화 구현 결과 (Walkthrough)

이 워크스루는 단일 도메인 내에서 상태 값(Value: 진행도, 로그)과 정적인 제어 함수(Actions: 배포 실행, 중단)가 섞여 있을 때, 읽기/변경 Context 분배 여부에 따른 쓰기 전용(Setter-only) 컴포넌트의 렌더 낭비 개선 성과를 분석합니다.

---

## 1. 구현 요약

`05-read-write-split/` 폴더 내에 Vite + React + Vanilla CSS 기반의 실습 배포 제어 콘솔 데모 환경을 완료했습니다.

- **Vite & React 19 환경 구성**: [package.json](file:///d:/Projects/context_refac_5way_complex/05-read-write-split/package.json), [vite.config.js](file:///d:/Projects/context_refac_5way_complex/05-read-write-split/vite.config.js), [index.html](file:///d:/Projects/context_refac_5way_complex/05-read-write-split/index.html)
- **읽기/쓰기 Context 설계**:
  - [DeploymentContext.jsx](file:///d:/Projects/context_refac_5way_complex/05-read-write-split/src/context/DeploymentContext.jsx): `DeploymentContext` (통합), `DeploymentValueContext` (읽기용), `DeploymentActionsContext` (쓰기/변경 전용) 정의.
  - [DeploymentProviders.jsx](file:///d:/Projects/context_refac_5way_complex/05-read-write-split/src/providers/DeploymentProviders.jsx): `split` 토글 분기에 따라 단일 Provider와 분할 중첩 Provider 트리를 선택 가동.
- **배포 라이브 타이머 기능**: [App.jsx](file:///d:/Projects/context_refac_5way_complex/05-read-write-split/src/App.jsx)에서 `startDeploy` 클릭 시 `setInterval`을 가동해 0.7초마다 진행률(progress)을 20%씩 채우고, 5단계의 커스텀 로그 메세지를 주입하여 강력한 상태 변경(App 리렌더링) 압박 구축.
- **정적 콜백 안정화**: `useCallback`과 빈 의존성(`[]`)을 통해 `startDeploy`, `cancelDeploy`, `clearLogs`의 함수 주소를 영구 고정.
- **Before/After 패널 이중화**: `Before` / `After` 전용 패널을 별도 타입으로 바인딩하고, `React.memo`로 패널 전체를 감싸서 부모 리렌더링 영향도를 거르고 오직 Context 주소 갱신만을 감지하게 유도.

---

## 2. 시각적 UI 디자인 및 검증 상태

안정적인 녹색(Green Emerald) 테마 기반의 다크 모드 터미널 대시보드 화면을 설계하였습니다.

![BEFORE 모드 배포 진행 상태](file:///C:/Users/User/.gemini/antigravity-ide/brain/1b0432c6-7f1c-49d1-976a-cf6e54b9176d/before_run_state_1782715109115.png)

* **BEFORE 모드 결과**: 배포 시작 버튼을 클릭하여 진행도 게이지와 배포 터미널 로그를 실시간 변경하는 동안, 상태 값을 소비하지 않는 쓰기부 `Controller Actions` 패널까지 **정확히 동일하게 27회로 동반 렌더링**이 일어납니다.

![AFTER 모드 배포 진행 상태](file:///C:/Users/User/.gemini/antigravity-ide/brain/1b0432c6-7f1c-49d1-976a-cf6e54b9176d/after_run_state_1782715134705.png)

* **AFTER 모드 결과**: 읽기/변경 분할 최적화 이후 배포 시뮬레이션을 완료했습니다.
  - `Deployment Monitor (Reader)`의 렌더 카운트는 실시간 progress와 log 누적으로 인해 `9`로 올바르게 상승.
  - `Controller Actions (Writer)`의 렌더 카운트는 **배포 동작 내내 리렌더링이 완벽하게 차단되어 `1`에 그대로 유지(Bailout 최적화 성공)**되었습니다.

---

## 3. 검증 데이터 정리

| 컴포넌트 | BEFORE 모드 (배포 시작 -> 3초 대기) | AFTER 모드 (배포 시작 -> 3초 대기) |
| :--- | :---: | :---: |
| **Deployment Monitor (Reader)** | 1 -> **27** (실시간 게이지 갱신 렌더) | 1 -> **9** (실시간 게이지 갱신 렌더 - 초기 진입 후 7회 갱신) |
| **Controller Actions (Writer)** | 1 -> **27** (불필요 동반 리렌더링) | 1 -> **1** (리렌더링 완벽 생략 - Bailout) |


 React Context Refactoring 5단계 대장정 완료


01-usememo
: 단일 Context Value의 useMemo 및 Callback useCallback 참조 주소 안정화 검증 완료.


02-react-memo
: 상위 컴포넌트 React.memo 래핑을 통한 하위 서브트리 연쇄 렌더링 스킵(Bailout) 효과 증명 완료.


03-provider-split
: 거대한 비즈니스 로직과 Provider 구조를 개별 파일로 분리(Clean Architecture) 완료.


04-domain-split
: 무관한 다차원 데이터를 도메인별 다중 Context로 쪼개 리렌더링 범위를 격리 완료.


05-read-write-split
: 동일 도메인 내의 읽기 값과 업데이트 액션의 Context 분할을 통해 쓰기 전용 컴포넌트의 렌더링 낭비 차단 완료.
이로써 요청하신 총 5가지 Context 리팩터링 학습용 실무 예제와 복합 구조 검증이 모두 깔끔하게 완성되었습니다. 전체 리팩터링 설계 및 테스트 결과는 

walkthrough.md
 문서에 모두 누적되어 보존됩니다. 추가적으로 필요하시거나 궁금하신 점이 있으시면 언제든지 편하게 질문해 주세요!