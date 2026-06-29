# 02-react-memo — Interactive Artifact 문서

> **React.memo**를 설명하기 위한 **기초적인 interactive artifact**(상호작용형 학습 도구)입니다.  
> 코드만 읽는 것이 아니라, 버튼을 눌러 **Layout → Main → Panel** 트리의 리렌더 횟수 변화를 눈으로 확인하며 props 기반 메모이제이션을 체득합니다.

빠른 실행·테스트 절차는 [`README.md`](./README.md)를 참고하세요.

---

## 1. 이 Artifact가 무엇인가

| 항목 | 설명 |
|------|------|
| **형태** | Vite + React 단일 페이지 데모 |
| **주제** | `React.memo`로 props가 같을 때 자식 컴포넌트 리렌더 건너뛰기 |
| **학습 방식** | BEFORE / AFTER 토글 + 3단 컴포넌트 트리 + 렌더 카운터 배지 + 콘솔 로그 |
| **한 줄 요약** | "부모만 리렌더되고 props는 그대로일 때, memo로 자식 트리 전체를 건너뛸 수 있다" |

이 앱은 **실무 패턴을 축소한 실험실**입니다. `counter` state로 `App`만 리렌더를 유발하고, `Layout`에 `memo`를 켜거나 끄며 **하위 트리(Main, Panel)의 리렌더 전파**를 관찰합니다.

Context는 사용하지 않습니다. **순수하게 컴포넌트 props + memo**만 다룹니다.

---

## 2. 학습 목적

### 배우는 것

1. React **기본 동작**: 부모가 리렌더되면 **props가 같아도** 자식은 함께 리렌더된다.
2. `memo(Component)`는 **props가 이전과 같으면** 리렌더를 건너뛰고 이전 결과를 재사용한다.
3. memo가 skip되면 **그 아래 자식 트리도 함께** 다시 그려지지 않는다(연쇄 skip).
4. memo는 **공짜가 아니다** — props 비교 비용이 있으므로, 무거운 컴포넌트·자주 안 바뀌는 props에만 쓴다.

### 배우지 않는 것 (의도적 제외)

- Context / useMemo (→ `01-usememo`, `04`, `05`)
- Provider 파일 분리 (→ `03-provider-split`)
- Context 도메인·읽기/변경 분리 (→ `04`, `05`)

---

## 3. 기술 스택

| 구분 | 기술 | 버전(대략) | 역할 |
|------|------|-----------|------|
| 런타임 | React | 19.x | UI, 컴포넌트 트리, hooks |
| 빌드 | Vite | 6.x | dev 서버, HMR, 번들 |
| 플러그인 | @vitejs/plugin-react | 4.x | JSX 변환 |
| 스타일 | 순수 CSS | — | `index.css` (보라 accent, nested 패널) |
| 상태 | `useState` | — | counter, memoEnabled |
| 메모이제이션 | `React.memo` | — | Layout, Main 컴포넌트 래핑 |
| 관찰 | 커스텀 훅 | — | `useRenderCount` |

**포트:** `5174` (`npm run dev`)

---

## 4. 프로젝트 구조

```
02-react-memo/
├── index.html
├── package.json
├── vite.config.js
├── README.md               # 실행·테스트 가이드 (짧은 버전)
├── ARTIFACT.md             # 본 문서 (개념·구조·구현 상세)
└── src/
    ├── main.jsx            # React 마운트 (StrictMode)
    ├── index.css           # 전역·패널·nested 스타일
    ├── App.jsx             # counter, BEFORE/AFTER 토글, Layout 선택
    ├── components/
    │   ├── Layout.jsx      # LayoutPlain / LayoutMemo, Main 선택
    │   ├── Main.jsx        # MainPlain / MainMemo, Panel 포함
    │   └── Panel.jsx       # leaf 컴포넌트 (렌더 관찰용)
    └── hooks/
        └── useRenderCount.js
```

---

## 5. UI 구조와 파일 매핑

### 5.1 화면 레이아웃 (위 → 아래)

```
┌──────────────────────────────────────────────────┐
│  [App.jsx]                                        │
│  ┌──────────────────────────────────────────────┐│
│  │ 제목 + subtitle                                ││
│  ├──────────────────────────────────────────────┤│
│  │ [ BEFORE — memo 없음 ] [ AFTER — memo 적용 ] ││  ← memoEnabled
│  ├──────────────────────────────────────────────┤│
│  │ App 패널                                       ││
│  │   · App 렌더 배지                              ││  ← useRenderCount
│  │   · counter 표시 + [ counter +1 ]              ││  ← counter state
│  │   · hint (BEFORE/AFTER 예상 결과)              ││
│  ├──────────────────────────────────────────────┤│
│  │ [Layout.jsx]  (.panel.nested)                 ││
│  │   · Layout 렌더 배지                           ││
│  │   ┌──────────────────────────────────────────┐││
│  │   │ [Main.jsx]  (.panel.nested)               │││
│  │   │   · Main 렌더 배지                         │││
│  │   │   ┌────────────────────────────────────┐ │││
│  │   │   │ [Panel.jsx]  (.panel.nested)        │ │││
│  │   │   │   · Panel 렌더 배지                   │ │││
│  │   │   └────────────────────────────────────┘ │││
│  │   └──────────────────────────────────────────┘││
│  └──────────────────────────────────────────────┘│
└──────────────────────────────────────────────────┘
```

### 5.2 컴포넌트 트리

```
App                              ← counter state, memoEnabled
└── Layout (Plain 또는 Memo)     ← memoChildren prop
    └── Main (Plain 또는 Memo)   ← Layout 내부에서 memoChildren에 따라 선택
        └── PanelPlain           ← leaf (memo 없음, 부모 skip 시 함께 skip)
```

| 관계 | 설명 |
|------|------|
| **부모** | `App` — counter 변경 시 여기서 리렌더 시작 |
| **직접 자식** | `Layout` — `memoChildren={memoEnabled}` prop 수신 |
| **손자·증손자** | `Main` → `Panel` — Layout이 skip되면 둘 다 skip |

---

## 6. State와 props 흐름

### 6.1 State 목록 (`App.jsx`)

| state | 초기값 | 역할 |
|-------|--------|------|
| `counter` | `0` | App 리렌더 유발 (Layout props와 **무관**) |
| `memoEnabled` | `false` | BEFORE / AFTER 모드, Layout 컴포넌트·Main variant 선택 |

### 6.2 Layout에 넘기는 props

```jsx
const Layout = memoEnabled ? LayoutMemo : LayoutPlain
// ...
<Layout memoChildren={memoEnabled} />
```

| prop | counter +1 시 | memo 비교 결과 (AFTER) |
|------|--------------|------------------------|
| `memoChildren` | `true` 유지 (또는 `false` 유지) | **변경 없음** → skip |

counter만 바꿀 때 `memoChildren` 값은 그대로이므로, `LayoutMemo`는 props shallow compare 후 **리렌더를 건너뜁니다**.

### 6.3 Layout 내부 Main 선택

```jsx
function LayoutBase({ memoChildren }) {
  const Main = memoChildren ? MainMemo : MainPlain
  return ( /* ... */ <Main /> )
}
```

AFTER 모드(`memoChildren === true`)일 때:

- `LayoutMemo`가 skip → `LayoutBase` 함수 자체가 다시 실행되지 않음
- → `MainMemo` / `PanelPlain`도 **함께 skip**

### 6.4 흐름 diagram

```
[counter +1 클릭]
       │
       ▼
   App 리렌더  (항상)
       │
       ▼
   Layout 에게 memoChildren 전달 (값 동일)
       │
       ├── BEFORE (LayoutPlain)
       │     → props 비교 없음 → Layout 리렌더
       │     → Main 리렌더 → Panel 리렌더
       │
       └── AFTER (LayoutMemo)
             → props 같음 → Layout SKIP
             → Main, Panel 도 SKIP
```

---

## 7. 동작 시나리오 (Interactive)

| # | 조작 | BEFORE 예상 | AFTER 예상 |
|---|------|------------|-----------|
| 1 | **counter +1** | Layout · Main · Panel 렌더 **전부 증가** | Layout · Main · Panel **그대로** |
| 2 | BEFORE ↔ AFTER 토글 | 모드 전환 시 트리 **1회** 리렌더 | 동일 (`memoChildren` 값 변경) |
| 3 | App 렌더 배지 | counter마다 **증가** | counter마다 **증가** (App은 memo 대상 아님) |

**관찰 포인트:** AFTER에서 counter +1만 반복할 때 Layout/Main/Panel 배지가 **멈추면** 학습 성공.

**콘솔:** `[render] App`, `Layout`, `Main`, `Panel` 로그로 계층별 확인.

---

## 8. Plain vs Memo export 패턴

이 artifact는 **같은 컴포넌트를 memo 유무 두 버전**으로 export합니다.

```jsx
// Layout.jsx
function LayoutBase({ memoChildren }) { /* ... */ }
export const LayoutPlain = LayoutBase
export const LayoutMemo = memo(LayoutBase)

// Main.jsx
function MainBase() { /* ... */ }
export const MainPlain = MainBase
export const MainMemo = memo(MainBase)
```

`App.jsx`에서:

```jsx
const Layout = memoEnabled ? LayoutMemo : LayoutPlain
```

| export | 용도 |
|--------|------|
| `LayoutPlain` / `MainPlain` | BEFORE — React 기본 리렌더 전파 |
| `LayoutMemo` / `MainMemo` | AFTER — props 같으면 skip |

**Panel**은 memo 없이 `PanelPlain`만 사용합니다. 부모 `Main`/`Layout`이 skip되면 leaf도 함께 skip되므로, Panel에 memo를 붙이지 않아도 데모 목적은 달성됩니다.

---

## 9. 파일별 구현 설명

### `src/App.jsx`

- **역할:** 실험 **조작 패널 + state + Layout 선택**
- `counter` — Layout과 무관한 리렌더 유발
- `memoEnabled` — `LayoutPlain` ↔ `LayoutMemo` 전환
- `<Layout memoChildren={memoEnabled} />` — AFTER에서 counter 변경 시에도 안정적인 prop

### `src/components/Layout.jsx`

- **역할:** memo **적용/미적용**의 1차 관찰 지점
- `LayoutBase` — 렌더 카운트 + `Main` variant 선택
- `LayoutMemo = memo(LayoutBase)` — AFTER의 핵심

### `src/components/Main.jsx`

- **역할:** Layout 아래 **2단계** 트리 (연쇄 skip 확인)
- AFTER에서 Layout이 skip되면 Main도 실행되지 않음을 배지로 확인

### `src/components/Panel.jsx`

- **역할:** **leaf** — 트리 최하단 리렌더 관찰
- memo 없음; 부모 skip의 연쇄 효과만 보여줌

### `src/hooks/useRenderCount.js`

- **역할:** 컴포넌트별 리렌더 **가시화**
- `useRef` 누적 + `console.log`

### `src/index.css`

- 보라 accent (`#a78bfa`), `.panel.nested`로 들여쓰기 시각화

---

## 10. 구현 패턴 (실무 적용)

### BEFORE — React 기본

```jsx
function Layout() {
  return <div><Main /></div>
}

function App() {
  const [counter, setCounter] = useState(0)
  // counter 변경 → App → Layout → Main → ... 전부 리렌더
  return <Layout />
}
```

### AFTER — memo 적용

```jsx
const Layout = memo(function Layout() {
  return <div><Main /></div>
})

function App() {
  const [counter, setCounter] = useState(0)
  // counter 변경 → App만 리렌더, Layout props 동일 → skip
  return <Layout />
}
```

### memo가 효과를 내려면

| 조건 | 설명 |
|------|------|
| props 안정 | 부모 리렌더 원인 state가 **자식 props로 전달되지 않을 것** |
| shallow compare | 객체·함수 prop은 **참조가 매번 바뀌면** memo 무효 |
| 비용 대비 | 렌더 비용 > props 비교 비용일 때만 의미 |

---

## 11. Artifact 설계 원칙

1. **Context 배제:** memo만 격리해서 설명 (01과 역할 분담)
2. **3단 트리:** skip이 **한 컴포넌트를 넘어 전파**됨을 보여줌
3. **Plain/Memo 이중 export:** BEFORE/AFTER를 **런타임 토글**로 비교
4. **counter = 무관 state:** props와 분리된 리렌더 유발 장치
5. **숫자로 증명:** App / Layout / Main / Panel 각각 배지

---

## 12. 01-usememo와의 관계

| | 01-usememo | 02-react-memo (본 artifact) |
|---|-----------|----------------------------|
| **최적화 대상** | Context `value` **참조** | 컴포넌트 **props** |
| **핵심 API** | `useMemo` | `React.memo` |
| **관찰 대상** | ThemeConsumer 1개 | Layout → Main → Panel 트리 |
| **연결** | 01에서 memo는 "관찰용"; 02에서 memo가 **주인공** |

01을 본 뒤 02를 하면: "Context value를 안정화해도, memo 없는 자식은 부모 따라 리렌더된다" → "memo로 props가 같을 때 skip한다" 순으로 이해가 이어집니다.

---

## 13. 한계와 주의

- **축소된 모델:** 실제 앱은 props에 객체·콜백이 섞이고, Context·상태 관리 라이브러리가 함께 있음
- **StrictMode:** `main.jsx`에서 `<StrictMode>` 사용 시, **리렌더되는** 컴포넌트는 dev에서 카운트가 2씩 올라갈 수 있음 (skip되는 컴포넌트는 그대로)
- **토글 시 remount:** `LayoutPlain` ↔ `LayoutMemo` 교체 시 컴포넌트 타입이 바뀌어 **배지가 리셋**될 수 있음 — counter 테스트 전 AFTER/BEFORE를 먼저 고정
- **memo 남용 금지:** 모든 컴포넌트에 붙이면 props 비교 비용만 증가

---

## 14. 확장 학습 경로

| 순서 | 폴더 | 다음 질문 |
|------|------|----------|
| 01 | usememo | Context value 참조는 어떻게 안정화할까? |
| **02 (현재)** | react-memo | props가 같을 때 리렌더를 어떻게 건너뛸까? |
| 03 | provider-split | Provider 로직을 파일로 어떻게 나눌까? |
| 04 | domain-split | Context를 도메인별로 나누면? |
| 05 | read-write-split | 읽기와 변경 Context를 분리하면? |

---

## 15. 요약

**02-react-memo**는 `React.memo`로 **props가 변하지 않을 때 자식 트리 리렌더를 건너뛰는** 패턴을 counter 버튼 하나로 체험하는 interactive artifact입니다.

- **목적:** "부모만 리렌더되고 props는 같다 → memo로 Layout/Main/Panel 전부 skip"
- **구조:** `App` → `Layout` → `Main` → `Panel` 3단 트리
- **핵심 구현:** `LayoutPlain`/`LayoutMemo` 토글 + `memoChildren` prop + `useRenderCount`
- **성공 기준:** AFTER 모드에서 counter +1 시 Layout · Main · Panel 렌더 배지가 **오르지 않음**
