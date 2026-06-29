# 05-context-read-write-split — Interactive Artifact 문서

> **Context 분리 (읽기 / 변경)**을 설명하기 위한 **기초적인 interactive artifact**(상호작용형 학습 도구)입니다.  
> BEFORE / AFTER 토글과 **theme 토글** 버튼으로, `{ theme, setTheme }`를 한 Context에 둘 때 vs **Value / Actions**로 나눌 때 **setter-only** 소비자의 리렌더 차이를 체득합니다.

빠른 실행·테스트 절차는 [`README.md`](./README.md)를 참고하세요.

---

## 1. 이 Artifact가 무엇인가

| 항목 | 설명 |
|------|------|
| **형태** | Vite + React 단일 페이지 데모 |
| **주제** | theme **읽기**(`ThemeValueContext`)와 **변경**(`ThemeActionsContext`) Context 분리 |
| **학습 방식** | BEFORE/AFTER 토글 + theme 토글 + ThemePreview / ResetButton 렌더 배지 |
| **한 줄 요약** | "setTheme만 쓰는 컴포넌트도 theme 변경 때문에 깨어난다 → 읽기/변경 분리로 setter-only는 skip" |

5가지 Context 기법 중 **가장 드물게 쓰는** 패턴입니다. 04가 **서로 다른 domain**(theme/user/locale) 분리라면, 05는 **같은 domain 안**에서 **읽기 vs 쓰기**를 나눕니다.

---

## 2. 학습 목적

### 배우는 것

1. `{ theme, setTheme }`를 **한 객체**로 Context에 넣으면, theme이 바뀔 때 **value 전체 참조**가 새로 만들어진다.
2. `setTheme`만 쓰는 컴포넌트도 **같은 Context를 구독**하면 theme 변경 시 **함께 리렌더**된다.
3. **읽기 Context**(primitive `theme`)와 **변경 Context**(`setTheme` 함수)로 나누면, setter-only 소비자는 **안 깨어난다**.
4. `useState`의 setter(`setTheme`)는 **참조가 안 변한다** → Actions Context value가 안정적.
5. 데모 관찰을 위해 **`React.memo`** + **`~Before` / `~After`** 컴포넌트 분리가 필요한 이유.

### 배우지 않는 것 (의도적 제외)

- domain별 Context 분리 (→ `04-context-domain-split`)
- Provider 파일 분리만 (→ `03-provider-split`)
- useMemo / memo 단독 심화 (→ `01`, `02`)

---

## 3. 기술 스택

| 구분 | 기술 | 버전(대략) | 역할 |
|------|------|-----------|------|
| 런타임 | React | 19.x | UI, Context, hooks |
| 빌드 | Vite | 6.x | dev 서버, HMR |
| 스타일 | 순수 CSS | — | green accent, theme-preview |
| 상태 | `useState` | — | split, theme (App) |
| 참조 안정 | `useMemo` | — | BEFORE 통합 value `{ theme, setTheme }` |
| 최적화 보조 | `React.memo` | — | ThemePreview / ResetButton Before·After |
| 관찰 | `useRenderCount` | — | 렌더 배지 + 콘솔 |

**포트:** `5177` (`npm run dev`)

---

## 4. 프로젝트 구조

```
05-context-read-write-split/
├── index.html
├── package.json
├── vite.config.js
├── README.md
├── ARTIFACT.md             # 본 문서
└── src/
    ├── main.jsx
    ├── index.css
    ├── App.jsx             # split 토글, theme state, theme 토글 버튼
    ├── context/
    │   └── ThemeContext.jsx    # 통합 + Value/Actions Context + 훅
    ├── providers/
    │   └── ThemeProviders.jsx  # BEFORE/AFTER Provider 트리
    ├── components/
    │   ├── ThemePreview.jsx    # theme 읽기 — PreviewBefore/After
    │   └── ResetButton.jsx     # setTheme만 — ResetBefore/After
    └── hooks/
        └── useRenderCount.js
```

---

## 5. UI 구조와 역할 매핑

### 5.1 화면 레이아웃

```
┌──────────────────────────────────────────────────┐
│  [App.jsx]                                        │
│  · BEFORE / AFTER 토글 (split)                    │
│  · [ theme 토글 (light ↔ dark) ]  ← 관찰 트리거   │
├──────────────────────────────────────────────────┤
│  [ThemeProviders.jsx]                             │
│  ┌ ThemePreview.jsx  ── theme 읽기 · 렌더 배지   │
│  └ ResetButton.jsx   ── setTheme만 · 렌더 배지    │
└──────────────────────────────────────────────────┘
```

### 5.2 컴포넌트 ↔ Context ↔ 역할

| UI | Context 사용 (BEFORE) | Context 사용 (AFTER) | theme 값 읽음? |
|----|----------------------|----------------------|----------------|
| **ThemePreview** | `useTheme().theme` | `useThemeValue()` | ✅ |
| **ResetButton** | `useTheme().setTheme` | `useThemeActions()` | ❌ |

---

## 6. BEFORE vs AFTER Provider 구조

### 6.1 BEFORE — Context 1개 (봉투 1개)

```jsx
const combinedValue = useMemo(() => ({ theme, setTheme }), [theme, setTheme])

<ThemeContext.Provider value={combinedValue}>
  <ThemePreviewBefore />
  <ResetButtonBefore />
</ThemeContext.Provider>
```

**문제:** theme이 바뀔 때마다 `{ theme, setTheme }` **객체 전체가 새 참조** → 이 Context를 구독하는 **ThemePreview와 ResetButton 모두** 리렌더.

> `setTheme` 함수 자체는 안 바뀌지만, **객체로 묶여 있어** value 참조가 바뀌면 구독자 전원이 깨어납니다.

### 6.2 AFTER — Value / Actions 분리 (봉투 2개)

```jsx
<ThemeValueContext.Provider value={theme}>
  <ThemeActionsContext.Provider value={setTheme}>
    <ThemePreviewAfter />
    <ResetButtonAfter />
  </ThemeActionsContext.Provider>
</ThemeValueContext.Provider>
```

| Context | value | theme 변경 시 |
|---------|-------|--------------|
| `ThemeValueContext` | `theme` (primitive) | **바뀜** → ThemePreview 리렌더 |
| `ThemeActionsContext` | `setTheme` (함수) | **그대로** → ResetButton skip |

### 6.3 흐름 diagram (theme 토글)

```
[App에서 theme 토글 클릭]
       │
       ▼
   App 리렌더 (theme state 변경)
       │
       ▼
   ThemeProviders 리렌더
       │
       ├── BEFORE
       │     combinedValue 새 객체
       │     → ThemePreview ↑  ResetButton ↑
       │
       └── AFTER
             ThemeValueContext: theme 변경 → ThemePreview ↑
             ThemeActionsContext: setTheme 동일 → ResetButton (memo) SKIP
```

---

## 7. State 목록

| state | 소유 | 초기값 | 역할 |
|-------|------|--------|------|
| `split` | `App.jsx` | `false` | BEFORE / AFTER 모드 |
| `theme` | `App.jsx` | `'dark'` | 읽기 값, Value Context / combined value |

`setTheme`은 `useState`에서 온 **안정적인 함수 참조** — Actions Context에 그대로 넣습니다.

---

## 8. 동작 시나리오 (Interactive)

| 조작 | BEFORE | AFTER |
|------|--------|-------|
| **theme 토글** (App 패널) | ThemePreview ↑ · ResetButton ↑ | ThemePreview ↑ · **ResetButton 그대로** |
| **ResetButton** "light로 초기화" | theme 변경 → 둘 다 ↑ | ThemePreview ↑ · ResetButton ↑ (theme 바뀌므로 Preview만 해당) |
| **split 토글** | variant 교체 → 1회 리렌더 | 동일 |

**핵심 관찰:** App 패널의 **theme 토글**만 반복 — ResetButton은 theme을 **읽지 않으므로** AFTER에서 배지가 **멈춰야** 성공.

---

## 9. ~Before / ~After + memo 패턴

### 9.1 View / Before / After 3층

```jsx
// ThemePreview.jsx
ThemePreviewView({ theme })     // 렌더 카운트·UI
ThemePreviewBefore              // useTheme().theme
ThemePreviewAfter               // useThemeValue()

// ResetButton.jsx
ResetButtonView({ setTheme })   // 렌더 카운트·버튼
ResetButtonBefore               // useTheme().setTheme
ResetButtonAfter                // useThemeActions()
```

### 9.2 왜 memo인가

`App`이 theme state를 갖고 있어 **theme 토글 시 App → ThemeProviders**가 리렌더됩니다.  
자식이 memo 없으면 **부모 리렌더만으로** ResetButton도 다시 그려져, Actions Context 분리 효과가 **가려집니다**.

`memo(ResetButtonAfter)` + Actions Context value 불변 → **skip**.

### 9.3 조건부 훅 회피

`App.jsx`에서 variant 선택:

```jsx
{split ? <ThemePreviewAfter /> : <ThemePreviewBefore />}
{split ? <ResetButtonAfter /> : <ResetButtonBefore />}
```

컴포넌트 **타입을 바꿔** 각각 고정된 훅만 호출 — Rules of Hooks 준수.

---

## 10. 파일별 구현 설명

### `src/App.jsx`

- `split`, `theme` state
- BEFORE/AFTER 토글, **theme 토글** 버튼 (ResetButton 관찰용)
- `ThemeProviders` + Before/After children 선택

### `src/context/ThemeContext.jsx`

| export | 용도 |
|--------|------|
| `ThemeContext` | BEFORE 통합 `{ theme, setTheme }` |
| `ThemeValueContext` | AFTER 읽기 — primitive `theme` |
| `ThemeActionsContext` | AFTER 변경 — `setTheme` 함수 |
| `useTheme()` | BEFORE 소비 |
| `useThemeValue()` | AFTER 읽기 |
| `useThemeActions()` | AFTER 변경 |

### `src/providers/ThemeProviders.jsx`

- `split === false` → `ThemeContext.Provider` + `combinedValue` (useMemo)
- `split === true` → Value / Actions 중첩 Provider

### `src/components/ThemePreview.jsx`

- theme **표시** — `data-theme` preview UI
- theme 변경 시 **항상** 리렌더 (읽기 구독)

### `src/components/ResetButton.jsx`

- `setTheme('light')`만 호출 — JSX에서 **theme 값 미사용**
- AFTER + App theme 토글 시 **리렌더 없음**이 목표

### `src/hooks/useRenderCount.js`

- 배지 숫자 + `[render] Component: #N` 콘솔

---

## 11. 구현 패턴 (실무 적용)

### BEFORE — 흔한 패턴

```jsx
const value = useMemo(() => ({ theme, setTheme }), [theme])

<ThemeContext.Provider value={value}>
  <HeavyTreeWithResetButton />
</ThemeContext.Provider>
```

theme 변경 → value 새 객체 → **setTheme만 쓰는 깊은 자식도** 리렌더.

### AFTER — 읽기/변경 분리

```jsx
<ThemeValueContext.Provider value={theme}>
  <ThemeActionsContext.Provider value={setTheme}>
    {children}
  </ThemeActionsContext.Provider>
</ThemeValueContext.Provider>

function ResetButton() {
  const setTheme = useThemeActions()
  // theme 바뀌어도 이 Context 구독만으로는 안 깨어남 (memo 권장)
  return <button onClick={() => setTheme('light')}>초기화</button>
}
```

### 언제 쓸까

| 상황 | 권장 |
|------|------|
| setter-only **무거운** 컴포넌트가 theme Context 아래 많음 | ✅ 검토 |
| theme + setTheme만, 가벼운 UI | ❌ 04·01로 충분한 경우 많음 |
| 대부분의 앱 | **과한 최적화**일 수 있음 |

**전제:** `setTheme` 참조가 React `useState` setter처럼 **안정적**일 때만 Actions Context가 의미 있습니다.

---

## 12. 04와의 차이 (같은 "분리" 다른 축)

| | 04 domain split | **05 read-write (본 artifact)** |
|---|----------------|--------------------------------|
| **나누는 기준** | theme / user / locale | **읽기(theme) / 변경(setTheme)** |
| **문제** | 무관 domain이 한 Context | **같은 domain**인데 setter-only가 읽기 변경에 끌림 |
| **Consumer** | Header / Profile / Footer | ThemePreview / ResetButton |
| **빈도** | 규모 커지면 흔함 | **드묾** |

---

## 13. Artifact 설계 원칙

1. **setter-only를 명시** — ResetButton JSX에 theme 표시 없음
2. **App theme 토글** — ResetButton 내부가 아닌 **부모에서** theme 변경 (관찰 시나리오 고정)
3. **2 Consumer만** — 읽기 vs 변경 대비를 최소 구성으로
4. **memo 필수** — 분리 효과 가시화
5. **5번째·마지막** — 01~04 다음 "고급/드문" 패턴

---

## 14. 다른 artifact와의 관계

```
01 useMemo     → value 참조 안정 (combined value에도 적용)
02 memo        → props/부모 리렌더 skip (본 데모 ResetButton에 적용)
03 Provider    → 파일 분리 (성능 무관)
04 domain      → Context를 domain별로
05 read-write  → 같은 domain 안 읽기/변경 (본 artifact)
```

**학습 순서:** 04까지로 "Context 줄이기"를 배운 뒤, 05는 **한 domain 안 finer split**으로 마무리.

---

## 15. 한계와 주의

- **축소 모델:** 실제 앱은 dispatch, reducer, callback deps 등 더 복잡
- **memo 전제:** ResetButtonAfter가 memo 없으면 AFTER 효과 안 보임
- **split 토글:** Before ↔ After 전환 시 배지 리셋 — 테스트 전 모드 고정
- **useThemeActions 검증:** `if (!setTheme)` — 초기 theme이 `'light'`여도 setTheme은 truthy (함수)
- **과용 경고:** 보일러plate(Context 2개 + hook 2개) 대비 이득이 작은 경우 많음

---

## 16. 확장 학습

| 이전 | 01~04 | Context 최적화 기본 |
| **현재** | 05 | setter-only까지 줄이기 |
| 실무 | — | Zustand selector, Jotai atom, Redux dispatch 분리 등 같은 문제의 다른 해법 |

---

## 17. 요약

**05-context-read-write-split**은 `{ theme, setTheme }` **통합 Context** vs **Value / Actions 분리**로 **setter-only Consumer**의 불필요 리렌더를 줄이는 패턴을 체험하는 interactive artifact입니다.

- **목적:** "setTheme만 써도 theme 변경에 끌려간다 → 읽기/변경 분리 + memo로 ResetButton skip"
- **구조:** `App`(theme state) → `ThemeProviders` → ThemePreview(읽기) + ResetButton(변경)
- **핵심 구현:** `split` 토글 + `ThemeValueContext` / `ThemeActionsContext` + `*Before`/`*After`(memo)
- **성공 기준:** AFTER에서 App **theme 토글** 시 ThemePreview만 ↑, ResetButton 배지 **유지**
