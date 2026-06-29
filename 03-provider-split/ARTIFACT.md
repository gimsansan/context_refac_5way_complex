# 03-provider-split — Interactive Artifact 문서

> **Provider 분리 (코드 정리)**를 설명하기 위한 **기초적인 interactive artifact**(상호작용형 학습 도구)입니다.  
> 렌더 횟수가 아니라 **파일·역할 분리**와 **theme 토글 동작**을 통해 "동작은 같고 구조만 정리된다"는 점을 체득합니다.

빠른 실행·테스트 절차는 [`README.md`](./README.md)를 참고하세요.

---

## 1. 이 Artifact가 무엇인가

| 항목 | 설명 |
|------|------|
| **형태** | Vite + React 단일 페이지 데모 |
| **주제** | theme 관련 Context 로직을 `ThemeProvider.jsx`로 분리하는 **코드 구조** 패턴 |
| **학습 방식** | UI 내 BEFORE/AFTER **파일 구조 비교** + theme 토글로 **동작 동일** 확인 |
| **한 줄 요약** | "App에 몰아넣던 state·Provider·data-theme를 Provider 파일로 빼도 동작은 같다" |

> ⚠️ **01·02·04·05와 목적이 다릅니다.**  
> 이 artifact는 **렌더링 최적화가 아니라 가독성·재사용성·유지보수**를 위한 리팩터링입니다. 5가지 Context 기법 세트를 유지하기 위해 포함했습니다.

---

## 2. 학습 목적

### 배우는 것

1. `App.jsx`에 state + Provider + UI가 **한꺼번에** 있으면 복잡해진다.
2. theme 로직을 **`ThemeProvider.jsx`** 로 옮기면 App은 **감싸기만** 하면 된다.
3. **동작·성능·리렌더 횟수는 동일** — 바뀌는 것은 **파일 구조와 책임 분리**뿐이다.
4. Context 정의(`ThemeContext.jsx`) · Provider 구현(`ThemeProvider.jsx`) · UI 소비(`Layout.jsx`)를 **역할별로 나누는** 실무 관례.

### 배우지 않는 것 (의도적 제외)

- 리렌더 최적화 비교 (→ `01-usememo`, `02-react-memo`, `04`, `05`)
- BEFORE/AFTER **런타임 토글** (구조는 UI **설명 패널**로만 비교)
- 렌더 카운트 배지 (성능 데모가 아님)

---

## 3. 기술 스택

| 구분 | 기술 | 버전(대략) | 역할 |
|------|------|-----------|------|
| 런타임 | React | 19.x | UI, Context, hooks |
| 빌드 | Vite | 6.x | dev 서버, HMR, 번들 |
| 플러그인 | @vitejs/plugin-react | 4.x | JSX 변환 |
| 스타일 | 순수 CSS | — | `index.css` (amber accent, file-tree UI) |
| 상태 | `useState` | — | theme (ThemeProvider 내부) |
| 참조 안정 | `useMemo` | — | Context value (실무 관례, 본 데모 주제는 아님) |
| Context | `createContext` | — | ThemeContext + useTheme |

**포트:** `5175` (`npm run dev`)

---

## 4. 프로젝트 구조

```
03-provider-split/
├── index.html
├── package.json
├── vite.config.js
├── README.md               # 실행·테스트 가이드 (짧은 버전)
├── ARTIFACT.md             # 본 문서 (개념·구조·구현 상세)
└── src/
    ├── main.jsx            # React 마운트 (StrictMode)
    ├── index.css           # file-box before/after, theme-preview
    ├── App.jsx             # 설명 UI + ThemeProvider로 Layout 감싸기
    ├── context/
    │   └── ThemeContext.jsx    # Context 생성 + useTheme 훅
    ├── providers/
    │   └── ThemeProvider.jsx   # state, useMemo, Provider, data-theme
    └── components/
        └── Layout.jsx          # UI만, useTheme()로 소비
```

---

## 5. UI 구조와 파일 매핑

### 5.1 화면 레이아웃 (위 → 아래)

```
┌──────────────────────────────────────────────────┐
│  [App.jsx]                                        │
│  ┌──────────────────────────────────────────────┐│
│  │ 제목 + subtitle (역할 분리 안내)              ││
│  ├──────────────────────────────────────────────┤│
│  │ 파일 구조 비교 패널                             ││
│  │  ┌─────────────────┐  ┌─────────────────┐  ││
│  │  │ BEFORE          │  │ AFTER           │  ││
│  │  │ App.jsx 한 파일  │  │ ThemeProvider   │  ││
│  │  │ · theme state   │  │ · App.jsx       │  ││
│  │  │ · useMemo       │  │ · Layout.jsx    │  ││
│  │  │ · Provider      │  │                 │  ││
│  │  │ · data-theme    │  │                 │  ││
│  │  │ · Layout        │  │                 │  ││
│  │  └─────────────────┘  └─────────────────┘  ││
│  ├──────────────────────────────────────────────┤│
│  │ ThemeProvider (providers/ThemeProvider.jsx)   ││
│  │  data-theme={theme}  .theme-preview           ││
│  │  ┌──────────────────────────────────────────┐││
│  │  │ [Layout.jsx]                              │││
│  │  │   · 현재 theme 배지                         │││
│  │  │   · [ theme 토글 ]                          │││
│  │  └──────────────────────────────────────────┘││
│  └──────────────────────────────────────────────┘│
└──────────────────────────────────────────────────┘
```

### 5.2 컴포넌트 트리

```
App                          ← 설명 UI, Provider 조립만
└── ThemeProvider            ← theme state, value, data-theme
    └── Layout               ← useTheme(), 토글 UI
```

| 계층 | 파일 | 책임 |
|------|------|------|
| **조립** | `App.jsx` | 페이지 설명 + `<ThemeProvider><Layout /></ThemeProvider>` |
| **로직** | `ThemeProvider.jsx` | state, useMemo, Provider, `data-theme` wrapper |
| **정의** | `ThemeContext.jsx` | Context + `useTheme()` |
| **UI** | `Layout.jsx` | theme 표시·토글 (Context 소비) |

---

## 6. BEFORE vs AFTER (구조 비교)

### 6.1 BEFORE — App.jsx 한 파일에 전부

```
App.jsx
├── useState('light')           ← theme state
├── useMemo → { theme, setTheme }
├── <ThemeContext.Provider>
├── <div data-theme={theme}>    ← 스타일 wrapper
└── <Layout />                  ← UI
```

**문제:** 진입점(App)과 theme 도메인 로직·Provider·스타일 wrapper·UI가 **한 파일에 혼재**.

### 6.2 AFTER — 역할별 파일 분리 (본 artifact 구현)

```
App.jsx
└── <ThemeProvider>
      └── <Layout />

ThemeProvider.jsx
├── useState, useMemo, Provider
└── <div data-theme={theme}>{children}</div>

ThemeContext.jsx
└── createContext + useTheme()

Layout.jsx
└── useTheme() → UI
```

**효과:** App은 **한 줄 조립**, theme 로직은 **재사용 가능한 Provider**, UI는 **Layout만** 보면 됨.

### 6.3 동작·성능

| 항목 | BEFORE (개념) | AFTER (본 repo) |
|------|----------------|-----------------|
| theme 토글 | 동작 | **동일** |
| data-theme 배경 | light/dark 전환 | **동일** |
| 리렌더 횟수 | — | **동일** (최적화 아님) |
| 파일 수 | 1 (개념상) | 4 (역할 분리) |

---

## 7. State와 데이터 흐름

### 7.1 State 위치

| state | 소유 파일 | 역할 |
|-------|----------|------|
| `theme` | `ThemeProvider.jsx` | `'light'` \| `'dark'` |
| `setTheme` | `ThemeProvider.jsx` | theme 변경 함수 |

`App.jsx`에는 **state가 없습니다.** — 분리의 핵심을 보여주기 위한 설계.

### 7.2 Context value

```jsx
// ThemeProvider.jsx
const value = useMemo(() => ({ theme, setTheme }), [theme])
```

`useMemo`는 01에서 배운 **실무 관례**로 포함되어 있으나, 본 artifact의 **주제는 파일 분리**입니다.

### 7.3 흐름 diagram

```
[Layout에서 theme 토글 클릭]
       │
       ▼
  setTheme()  ← useTheme() → Context
       │
       ▼
  ThemeProvider 의 theme state 변경
       │
       ├── value 갱신 (useMemo)
       ├── data-theme 속성 변경 → .theme-preview 배경 전환
       │
       ▼
  Layout 리렌더 → 배지·UI 갱신
```

---

## 8. 동작 시나리오 (Interactive)

| # | 조작 | 확인할 것 |
|---|------|----------|
| 1 | **파일 구조 비교** 패널 읽기 | BEFORE(한 파일) vs AFTER(3파일+) 역할 |
| 2 | **theme 토글** 클릭 | `현재 theme` 배지 light ↔ dark |
| 3 | theme-preview 영역 | `data-theme`에 따른 **배경색** 전환 (`.theme-preview[data-theme='light'|'dark']`) |

**성공 기준:** 토글 시 theme 값·배경이 바뀌고, "분리해도 **사용자에게 보이는 동작은 같다**"는 것을 이해.

> 렌더 카운트는 **의도적으로 없음** — 이 artifact는 성능 측정 도구가 아닙니다.

---

## 9. 파일별 구현 설명

### `src/App.jsx`

- **역할:** 학습 **설명 UI** + Provider **조립만**
- `file-tree` — BEFORE/AFTER 구조를 **정적 UI**로 비교 (코드 실행 토글 아님)
- `<ThemeProvider><Layout /></ThemeProvider>` — AFTER 패턴의 실제 적용

### `src/providers/ThemeProvider.jsx`

- **역할:** theme **도메인 로직** 캡슐화
- `useState('light')` — state 소유
- `useMemo` + `ThemeContext.Provider` — value 전달
- `<div data-theme={theme} className="theme-preview">` — theme에 따른 wrapper 스타일

### `src/context/ThemeContext.jsx`

- **역할:** Context **계약** 정의
- `ThemeContext` — Provider/Consumer 연결
- `useTheme()` — Provider 밖 사용 시 에러 (안전한 소비 API)

### `src/components/Layout.jsx`

- **역할:** **UI만** — Context 소비측
- `useTheme()`으로 `{ theme, setTheme }` 사용
- 버튼으로 토글 — Provider 분리 후에도 **소비 방식은 동일**

### `src/index.css`

- `.file-box.before` / `.after` — 구조 비교 시각화 (coral / green)
- `.theme-preview[data-theme='light'|'dark']` — 토글 시 배경 변화

---

## 10. 구현 패턴 (실무 적용)

### BEFORE — 흔한 초기 코드

```jsx
// App.jsx — 전부 한곳
function App() {
  const [theme, setTheme] = useState('light')
  const value = useMemo(() => ({ theme, setTheme }), [theme])

  return (
    <ThemeContext.Provider value={value}>
      <div data-theme={theme}>
        <Layout />
      </div>
    </ThemeContext.Provider>
  )
}
```

### AFTER — Provider 분리 (본 repo)

```jsx
// App.jsx
function App() {
  return (
    <ThemeProvider>
      <Layout />
    </ThemeProvider>
  )
}

// providers/ThemeProvider.jsx
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('light')
  const value = useMemo(() => ({ theme, setTheme }), [theme])
  return (
    <ThemeContext.Provider value={value}>
      <div data-theme={theme}>{children}</div>
    </ThemeContext.Provider>
  )
}
```

### 언제 분리할까

| 상황 | 분리 권장 |
|------|----------|
| theme 로직이 App에 **10줄 이상** 붙음 | ✅ |
| 여러 페이지/레이아웃에서 **같은 Provider** 재사용 | ✅ |
| 테스트에서 Provider **mock**이 필요 | ✅ |
| theme + setTheme만 있는 **아주 작은 앱** | 선택 (과할 수 있음) |

---

## 11. Artifact 설계 원칙

1. **최적화 배제:** 렌더 카운트·BEFORE/AFTER 런타임 전환 없음
2. **구조 시각화:** file-tree UI로 **개념적 BEFORE** vs **실제 AFTER** 대비
3. **동작 확인:** theme 토글로 "분리해도 똑같이 동작" 증명
4. **App에 state 없음:** "App은 조립만"을 코드로 강조
5. **4파일 관례:** `context/` · `providers/` · `components/` 디렉터리 패턴

---

## 12. 다른 artifact와의 관계

| | 01-usememo | 02-react-memo | **03 (본 artifact)** | 04 domain | 05 read-write |
|---|-----------|---------------|---------------------|-----------|---------------|
| **목적** | value 참조 | props memo | **파일 분리** | Context 분리 | 읽기/변경 분리 |
| **성능** | ✅ | ✅ | ❌ (동일) | ✅ | ✅ |
| **관찰** | 렌더 배지 | 렌더 배지 | **구조 + 토글** | 렌더 배지 | 렌더 배지 |

**학습 순서:** 01에서 `useMemo`를 ThemeProvider에 넣는 **실무 습관**을 본 뒤, 03에서 그 로직을 **파일로 빼는** 리팩터링을 이해하면 자연스럽게 연결됩니다.

---

## 13. 한계와 주의

- **UI의 BEFORE는 개념 설명** — 실제 BEFORE 코드(한 파일 버전)는 repo에 없고, AFTER만 구현되어 있습니다.
- **성능 기대 금지** — 파일을 나눈다고 리렌더가 줄지 않습니다.
- **과한 분리** — Provider·Context·Layout·훅을 무조건 4파일로 쪼개면 작은 프로젝트에서는 오히려 탐색 비용 증가.
- **StrictMode:** `main.jsx`에서 dev 이중 렌더 가능 (본 데모는 카운트 미표시).

---

## 14. 확장 학습 경로

| 다음 | 폴더 | 질문 |
|------|------|------|
| 이전 | 01, 02 | value·memo로 리렌더 줄이기 |
| **현재** | 03 | 로직을 Provider 파일로 빼기 |
| 다음 | 04 | Context를 theme/user/locale로 나누면? |
| 다음 | 05 | 읽기·변경 Context 분리는? |

---

## 15. 요약

**03-provider-split**은 Context theme 로직을 **`ThemeProvider.jsx`로 분리**해도 **동작은 그대로**라는 것을 보여주는 interactive artifact입니다.

- **목적:** App 복잡도 ↓, 재사용·가독성 ↑ (성능 변화 없음)
- **구조:** `App`(조립) → `ThemeProvider`(로직) → `Layout`(UI) + `ThemeContext`(계약)
- **핵심 구현:** file-tree 설명 UI + `ThemeProvider` + theme 토글
- **성공 기준:** 구조 차이를 이해하고, 토글 시 theme·배경이 **분리 전과 같이** 동작함을 확인
