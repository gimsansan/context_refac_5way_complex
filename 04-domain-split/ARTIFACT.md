# 04-context-domain-split — Interactive Artifact 문서

> **Context 분리 (도메인별)**를 설명하기 위한 **기초적인 interactive artifact**(상호작용형 학습 도구)입니다.  
> BEFORE / AFTER 토글과 **theme · user · locale** 변경 버튼으로, **한 Context에 섞었을 때 vs 도메인별로 나눴을 때** 리렌더 범위 차이를 체득합니다.

빠른 실행·테스트 절차는 [`README.md`](./README.md)를 참고하세요.

---

## 1. 이 Artifact가 무엇인가

| 항목 | 설명 |
|------|------|
| **형태** | Vite + React 단일 페이지 데모 |
| **주제** | `AppContext` 1개 vs `ThemeContext` / `UserContext` / `LocaleContext` 분리 |
| **학습 방식** | BEFORE/AFTER 토글 + 3종 state 변경 + Header/Profile/Footer 렌더 배지 |
| **한 줄 요약** | "theme만 바꿔도 user만 쓰는 컴포넌트가 깨어난다 → Context를 도메인별로 나누면 필요한 것만 리렌더" |

이 앱은 **God Context**(모든 값을 한 Context에 몰아넣기)의 문제를 축소 모델로 보여줍니다. 세 컴포넌트가 각각 theme / user / locale **하나씩만** 쓰는데, BEFORE에서는 **어떤 값이 바뀌어도 셋 다** 리렌더됩니다.

---

## 2. 학습 목적

### 배우는 것

1. 하나의 Context value에 **서로 무관한 값**이 섞이면, 하나만 바뀌어도 **전체 value 참조가 새로** 만들어진다.
2. `AppContext`를 구독하는 **모든** 컴포넌트가 리렌더된다 — 실제로 쓰는 필드와 무관하게.
3. **도메인별 Context 분리** 후에는 각 컴포넌트가 **자기 Context만** 구독 → 해당 값 변경 시에만 리렌더.
4. 데모 관찰을 위해 소비자에 **`React.memo`** + **`~Before` / `~After` 컴포넌트 분리**가 필요한 이유.

### 배우지 않는 것 (의도적 제외)

- Provider 파일 분리만 (→ `03-provider-split` — 성능 변화 없음)
- 읽기/변경 Context 분리 (→ `05-context-read-write-split`)
- useMemo 단독·memo 단독 심화 (→ `01`, `02`)

---

## 3. 기술 스택

| 구분 | 기술 | 버전(대략) | 역할 |
|------|------|-----------|------|
| 런타임 | React | 19.x | UI, 다중 Context, hooks |
| 빌드 | Vite | 6.x | dev 서버, HMR |
| 스타일 | 순수 CSS | — | coral accent, controls |
| 상태 | `useState` | — | split, theme, user, locale |
| 참조 안정 | `useMemo` | — | 각 Context value 객체 |
| 최적화 보조 | `React.memo` | — | Header/Profile/Footer Before·After |
| 관찰 | `useRenderCount` | — | 컴포넌트별 렌더 배지 |

**포트:** `5176` (`npm run dev`)

---

## 4. 프로젝트 구조

```
04-context-domain-split/
├── index.html
├── package.json
├── vite.config.js
├── README.md
├── ARTIFACT.md             # 본 문서
└── src/
    ├── main.jsx
    ├── index.css
    ├── App.jsx             # split 토글, 3종 state 변경 버튼
    ├── context/
    │   └── contexts.jsx    # AppContext + Theme/User/Locale + 훅
    ├── providers/
    │   └── AppProviders.jsx    # BEFORE/AFTER Provider 트리
    ├── components/
    │   ├── Header.jsx      # theme — HeaderBefore / HeaderAfter
    │   ├── Profile.jsx     # user   — ProfileBefore / ProfileAfter
    │   └── Footer.jsx      # locale — FooterBefore / FooterAfter
    └── hooks/
        └── useRenderCount.js
```

---

## 5. UI 구조와 도메인 매핑

### 5.1 화면 레이아웃

```
┌──────────────────────────────────────────────────┐
│  [App.jsx]                                        │
│  · BEFORE / AFTER 토글 (split)                    │
│  · [ theme 변경 ] [ user 변경 ] [ locale 변경 ]   │
├──────────────────────────────────────────────────┤
│  [AppProviders.jsx]                               │
│  ┌ Header.jsx  ── theme만 표시 · 렌더 배지       │
│  ┌ Profile.jsx ── user만 표시 · 렌더 배지         │
│  └ Footer.jsx  ── locale만 표시 · 렌더 배지     │
└──────────────────────────────────────────────────┘
```

### 5.2 컴포넌트 ↔ Context ↔ 값

| UI 컴포넌트 | 사용 필드 | BEFORE 구독 | AFTER 구독 |
|------------|----------|-------------|------------|
| **Header** | `theme` | `AppContext` (전체) | `ThemeContext` |
| **Profile** | `user` | `AppContext` (전체) | `UserContext` |
| **Footer** | `locale` | `AppContext` (전체) | `LocaleContext` |

---

## 6. BEFORE vs AFTER Provider 구조

### 6.1 BEFORE — AppContext 1개

```jsx
const appValue = useMemo(
  () => ({ theme, setTheme, user, setUser, locale, setLocale }),
  [theme, user, locale, setTheme, setUser, setLocale],
)

<AppContext.Provider value={appValue}>
  <HeaderBefore />   {/* useAppContext().theme */}
  <ProfileBefore />  {/* useAppContext().user */}
  <FooterBefore />   {/* useAppContext().locale */}
</AppContext.Provider>
```

**문제:** `theme`만 바뀌어도 `appValue` **객체 전체가 새 참조** → AppContext 구독자 **전원** 리렌더.

### 6.2 AFTER — 도메인별 3 Context (중첩 Provider)

```jsx
<ThemeContext.Provider value={themeValue}>
  <UserContext.Provider value={userValue}>
    <LocaleContext.Provider value={localeValue}>
      <HeaderAfter />   {/* useTheme().theme */}
      <ProfileAfter />  {/* useUser().user */}
      <FooterAfter />   {/* useLocale().locale */}
    </LocaleContext.Provider>
  </UserContext.Provider>
</ThemeContext.Provider>
```

**효과:** `theme` 변경 → `themeValue`만 새 참조 → **HeaderAfter만** Context 구독 변경으로 리렌더.

### 6.3 흐름 diagram (theme 변경 예)

```
[theme 변경 클릭]
       │
       ▼
   App 리렌더 → AppProviders 리렌더
       │
       ├── BEFORE
       │     appValue 새 객체 → Header·Profile·Footer 전부 리렌더
       │
       └── AFTER
             themeValue만 새 객체
             userValue, localeValue 참조 유지
             → HeaderAfter만 리렌더 (memo + ThemeContext 구독)
             → ProfileAfter, FooterAfter SKIP
```

---

## 7. State 목록

| state | 소유 | 초기값 | 변경 버튼 |
|-------|------|--------|----------|
| `split` | `App.jsx` | `false` | BEFORE/AFTER 토글 |
| `theme` | `App.jsx` | `'light'` | theme 변경 (light ↔ dark) |
| `user` | `App.jsx` | `'guest'` | user 변경 (guest ↔ admin) |
| `locale` | `App.jsx` | `'ko'` | locale 변경 (ko ↔ en) |

state는 **App에 모여** 있고, `AppProviders`에 props로 내려갑니다. AFTER에서도 state 위치는 같고, **Context 전달 방식만** 달라집니다.

---

## 8. 동작 시나리오 (Interactive)

| 조작 | BEFORE | AFTER |
|------|--------|-------|
| **theme 변경** | Header · Profile · Footer **전부** ↑ | **Header만** ↑ |
| **user 변경** | **전부** ↑ | **Profile만** ↑ |
| **locale 변경** | **전부** ↑ | **Footer만** ↑ |
| **split 토글** | Provider·컴포넌트 variant 교체 → 1회 리렌더 | 동일 |

**성공 기준:** AFTER에서 각 버튼마다 **해당 패널 배지만** 증가.

---

## 9. ~Before / ~After + memo 패턴

### 9.1 왜 두 variant로 나눴나

조건부 훅은 React 규칙 위반입니다:

```jsx
// ❌ 금지
const theme = split ? useTheme().theme : useAppContext().theme
```

대신 **항상 같은 훅**을 쓰는 별도 컴포넌트:

```jsx
export const HeaderBefore = memo(function HeaderBefore() {
  const { theme } = useAppContext()
  return <HeaderView theme={theme} />
})

export const HeaderAfter = memo(function HeaderAfter() {
  const { theme } = useTheme()
  return <HeaderView theme={theme} />
})
```

`AppProviders`에서 `split`에 따라 **다른 컴포넌트를 렌더** — 훅 규칙 준수.

### 9.2 왜 memo인가

`AppProviders`가 리렌더될 때 자식이 memo 없으면 **무조건 같이 리렌더** → Context 분리 효과가 가려짐.  
`memo`로 부모 리렌더 전파를 막으면, **구독 Context value 변경**만 리렌더 원인으로 남습니다.

### 9.3 View / Before / After 3층

```
HeaderView({ theme })     ← 렌더 카운트·UI (공통)
HeaderBefore              ← useAppContext()
HeaderAfter               ← useTheme()
```

Profile, Footer도 동일 패턴.

---

## 10. 파일별 구현 설명

### `src/App.jsx`

- `split`, `theme`, `user`, `locale` state
- BEFORE/AFTER 토글, 3종 변경 버튼
- `<AppProviders ... />`에 state 전달

### `src/context/contexts.jsx`

- `AppContext` — BEFORE용 통합 Context
- `ThemeContext`, `UserContext`, `LocaleContext` — AFTER용
- `useAppContext`, `useTheme`, `useUser`, `useLocale` — 타입·에러 안전 소비 API

### `src/providers/AppProviders.jsx`

- `appValue` / `themeValue` / `userValue` / `localeValue` — 각각 `useMemo`
- `split === false` → 단일 Provider + `*Before` 컴포넌트
- `split === true` → 중첩 3 Provider + `*After` 컴포넌트

### `src/components/Header.jsx` · `Profile.jsx` · `Footer.jsx`

- `*View` — 렌더 배지 + 표시 UI
- `*Before` / `*After` — 구독 Context만 다름, 둘 다 `memo`

### `src/hooks/useRenderCount.js`

- 컴포넌트별 리렌더 가시화 + 콘솔 로그

---

## 11. 구현 패턴 (실무 적용)

### BEFORE — God Context

```jsx
const value = {
  theme, setTheme,
  user, setUser,
  locale, setLocale,
}
<AppContext.Provider value={value}>
  {children}
</AppContext.Provider>
```

### AFTER — 도메인별 분리

```jsx
<ThemeContext.Provider value={themeValue}>
  <UserContext.Provider value={userValue}>
    <LocaleContext.Provider value={localeValue}>
      {children}
    </LocaleContext.Provider>
  </UserContext.Provider>
</ThemeContext.Provider>
```

### 언제 분리할까

| 상황 | 권장 |
|------|------|
| Context value에 **무관한 값 3개 이상** | ✅ 분리 검토 |
| theme + setTheme만 | ❌ 과함 (03 Provider 분리로 충분) |
| 한 필드 변경 시 **많은 Consumer**가 불필요 리렌더 | ✅ 분리 효과 큼 |

각 value에는 01에서 배운 **`useMemo`**를 적용해 참조도 안정화합니다.

---

## 12. Artifact 설계 원칙

1. **3 Consumer · 3 Domain** — theme/user/locale 1:1 매핑으로 인과 명확
2. **동일 state, 다른 Provider** — BEFORE/AFTER 차이가 **Context 구조**뿐임을 증명
3. **memo + Before/After** — 관찰 가능한 데모 (실무에서도 memo와 병행하는 경우 많음)
4. **한 번에 하나씩 변경** — 버튼 3개로 **어떤 Consumer만** 움직이는지 분리 관찰
5. **03과 구분** — 03은 파일 정리, 04는 **리렌더 범위** 최적화

---

## 13. 다른 artifact와의 관계

| | 01 | 02 | 03 | **04 (본)** | 05 |
|---|----|----|----|----|-----|
| **핵심** | value useMemo | memo | Provider 파일 | **Context 도메인** | 읽기/변경 |
| **관찰** | 1 Consumer | 3단 트리 | 구조+토글 | **3 Consumer 선택적** | setter-only |

**연결:** 01의 useMemo → 04의 각 domain value에도 적용. 03에서 Provider 파일을 나눈 뒤, 04에서 **Context 자체**를 나누는 다음 단계.

---

## 14. 한계와 주의

- **축소 모델:** 실제 앱은 Zustand/Redux, 서버 state, 더 많은 domain 존재
- **StrictMode:** dev에서 리렌더되는 컴포넌트 카운트 2씩 가능
- **Provider 중첩 depth:** 3개면 괜찮지만, 더 많아지면 `providers/` 조합·compound 패턴 검토
- **split 토글:** Before ↔ After 전환 시 컴포넌트 타입 변경 → 배지 리셋 가능. 테스트 전 모드 고정 권장
- **과한 분리:** domain마다 Context + Provider + hook + file = 보일러플ate 증가

---

## 15. 확장 학습 경로

| | 폴더 | 질문 |
|---|------|------|
| 이전 | 01~03 | value 안정화, memo, Provider 파일 |
| **현재** | 04 | Context를 domain별로 나누면? |
| 다음 | 05 | 같은 domain 안에서 읽기/변경 분리는? |

---

## 16. 요약

**04-context-domain-split**은 **God Context**를 **Theme / User / Locale**로 나눠 **필요한 Consumer만** 리렌더시키는 패턴을 체험하는 interactive artifact입니다.

- **목적:** "한 Context에 섞으면 전부 깨어난다 → domain 분리로 범위 축소"
- **구조:** `App` → `AppProviders` → Header / Profile / Footer
- **핵심 구현:** `split` 토글 + `*Before`/`*After`(memo) + 3종 state 변경
- **성공 기준:** AFTER에서 theme/user/locale 각 변경 시 **해당 패널 배지만** 증가
