# 01-usememo — Interactive Artifact 문서

> **useMemo**를 설명하기 위한 **기초적인 interactive artifact**(상호작용형 학습 도구)입니다.  
> 코드만 읽는 것이 아니라, 버튼을 눌러 **리렌더 횟수 변화**를 눈으로 확인하며 Context value 참조 안정화를 체득합니다.

빠른 실행·테스트 절차는 [`README.md`](./README.md)를 참고하세요.

---

## 1. 이 Artifact가 무엇인가

| 항목 | 설명 |
|------|------|
| **형태** | Vite + React 단일 페이지 데모 |
| **주제** | Context Provider의 `value` 객체를 `useMemo`로 안정화하는 패턴 |
| **학습 방식** | BEFORE / AFTER 토글 + 렌더 카운터 배지 + 콘솔 로그 |
| **한 줄 요약** | "theme은 그대로인데 부모만 리렌더될 때, Context value 참조가 바뀌면 구독자도 깨어난다" |

이 앱은 **실무 패턴을 축소한 실험실**입니다. counter(state)로 의도적으로 부모 리렌더를 유발하고, Context value를 inline 객체 vs `useMemo` 객체로 바꿔가며 **ThemeConsumer의 리렌더 여부**만 관찰합니다.

---

## 2. 학습 목적

### 배우는 것

1. **Context는 value의 참조(reference)가 바뀌면** 구독 컴포넌트를 리렌더한다.
2. `value={{ theme, setTheme }}`처럼 **인라인 객체**는 렌더마다 새 참조가 생긴다.
3. `useMemo(() => ({ theme, setTheme }), [theme])`는 **theme이 같을 때 같은 객체**를 재사용한다.
4. `useMemo`만으로는 부족할 수 있고, **소비자 쪽 `React.memo`**와 함께 봐야 효과가 분리되어 보인다.

### 배우지 않는 것 (의도적 제외)

- Context 도메인 분리 (→ `04-context-domain-split`)
- 읽기/변경 Context 분리 (→ `05-context-read-write-split`)
- Provider 파일 분리 (→ `03-provider-split`)
- `React.memo` 단독 설명 (→ `02-react-memo`)

---

## 3. 기술 스택

| 구분 | 기술 | 버전(대략) | 역할 |
|------|------|-----------|------|
| 런타임 | React | 19.x | UI, Context, hooks |
| 빌드 | Vite | 6.x | dev 서버, HMR, 번들 |
| 플러그인 | @vitejs/plugin-react | 4.x | JSX 변환 |
| 스타일 | 순수 CSS | — | `index.css` (외부 UI 라이브러리 없음) |
| 상태 | `useState` | — | theme, counter, useMemoEnabled |
| 메모이제이션 | `useMemo` | — | Context value 참조 안정화 |
| 최적화 보조 | `React.memo` | — | ThemeConsumer 부모 리렌더 차단 |
| 관찰 | 커스텀 훅 | — | `useRenderCount` |

**포트:** `5173` (`npm run dev`)

---

## 4. 프로젝트 구조

```
01-usememo/
├── index.html              # HTML 진입점
├── package.json
├── vite.config.js
├── README.md               # 실행·테스트 가이드 (짧은 버전)
├── ARTIFACT.md             # 본 문서 (개념·구조·구현 상세)
└── src/
    ├── main.jsx            # React 마운트
    ├── index.css           # 전역·패널·버튼 스타일
    ├── App.jsx             # state, Provider, 상단 UI, BEFORE/AFTER 토글
    ├── context/
    │   └── ThemeContext.jsx    # Context 생성 + useTheme 훅
    ├── components/
    │   └── ThemeConsumer.jsx   # memo + Context 구독 UI
    └── hooks/
        └── useRenderCount.js   # 렌더 횟수 카운트·콘솔 출력
```

---

## 5. UI 구조와 파일 매핑

### 5.1 화면 레이아웃 (위 → 아래)

```
┌──────────────────────────────────────────────────┐
│  [App.jsx]                                        │
│  ┌──────────────────────────────────────────────┐│
│  │ 제목 + subtitle (학습 안내)                    ││
│  ├──────────────────────────────────────────────┤│
│  │ [ BEFORE — inline value ] [ AFTER — useMemo ] ││  ← useMemoEnabled
│  ├──────────────────────────────────────────────┤│
│  │ App 패널                                       ││
│  │   · App 렌더 배지                              ││  ← useRenderCount
│  │   · counter 표시                               ││  ← counter state
│  │   · [ counter +1 ]                             ││  ← 리렌더 유발 버튼
│  │   · hint (BEFORE/AFTER 예상 결과)              ││
│  ├──────────────────────────────────────────────┤│
│  │ ThemeContext.Provider  value={contextValue}    ││  ← App.jsx
│  │ ┌────────────────────────────────────────────┐││
│  │ │ [ThemeConsumer.jsx]                         │││
│  │ │   · 렌더 횟수 배지                           │││  ← useRenderCount
│  │ │   · 현재 theme                               │││  ← useTheme()
│  │ │   · [ light ] [ dark ]                       │││  ← setTheme()
│  │ └────────────────────────────────────────────┘││
│  └──────────────────────────────────────────────┘│
└──────────────────────────────────────────────────┘
```

### 5.2 컴포넌트 트리

```
App                          ← state 소유 (theme, counter, useMemoEnabled)
└── ThemeContext.Provider    ← contextValue 전달
    └── ThemeConsumer        ← memo(ThemeConsumerBase), Context 구독
```

- **부모·조상:** `App` (counter 변경 시 여기서 리렌더 시작)
- **직접 부모:** `ThemeContext.Provider` (React 트리상 ThemeConsumer의 바로 위)
- **자식:** `ThemeConsumer` (Context value 변경 또는 memo skip 여부의 관찰 대상)

---

## 6. State와 데이터 흐름

### 6.1 State 목록 (`App.jsx`)

| state | 초기값 | 역할 |
|-------|--------|------|
| `theme` | `'light'` | Context value 내용, ThemeConsumer 표시 |
| `setTheme` | (useState) | theme 변경 함수, value에 포함 |
| `counter` | `0` | **theme과 무관** — 부모 리렌더 유발용 |
| `useMemoEnabled` | `false` | BEFORE / AFTER 모드 전환 |

### 6.2 Context value 생성

```jsx
const memoValue = useMemo(() => ({ theme, setTheme }), [theme])
const inlineValue = { theme, setTheme }   // 렌더마다 새 객체
const contextValue = useMemoEnabled ? memoValue : inlineValue
```

| 모드 | value 생성 방식 | counter +1 시 참조 |
|------|----------------|-------------------|
| BEFORE | `inlineValue` | **매번 새 참조** |
| AFTER | `memoValue` | theme 불변 → **같은 참조 유지** |

### 6.3 흐름 다이agram

```
[counter +1 클릭]
       │
       ▼
   App 리렌더
       │
       ├── contextValue 재계산
       │     BEFORE: 새 객체 { theme, setTheme }
       │     AFTER:  useMemo가 기존 객체 재사용
       │
       ▼
ThemeContext.Provider  value={contextValue}
       │
       ▼
ThemeConsumer (memo)
       │
       ├── props 없음 + memo → 부모 리렌더만으로는 skip 가능
       └── Context value 참조 변경 시 → 리렌더 (BEFORE에서 발생)
```

---

## 7. 동작 시나리오 (Interactive)

| # | 조작 | BEFORE 예상 | AFTER 예상 |
|---|------|------------|-----------|
| 1 | **counter +1** (theme 유지) | ThemeConsumer 렌더 **증가** | ThemeConsumer 렌더 **유지** |
| 2 | **light / dark** 클릭 | ThemeConsumer 렌더 **증가** | ThemeConsumer 렌더 **증가** |
| 3 | BEFORE ↔ AFTER 토글 | 모드 전환 시 1회 리렌더 | 동일 |

**관찰 포인트:** counter만 바꿀 때 ThemeConsumer 배지 숫자가 BEFORE에서는 올라가고 AFTER에서는 멈추면 학습 성공.

**콘솔:** `[render] App: #N`, `[render] ThemeConsumer: #N` 로그로도 확인 가능.

---

## 8. 왜 `React.memo`가 함께 필요한가

`useMemo`는 **Context value 참조**만 안정화합니다.  
`ThemeConsumer`에 `memo`가 없으면:

1. counter +1 → `App` 리렌더
2. React 기본 규칙: **부모 리렌더 → 자식도 리렌더**
3. Context value 참조가 같아도 ThemeConsumer는 **무조건** 다시 그려짐
4. BEFORE / AFTER **차이가 화면에 안 보임**

`memo(ThemeConsumerBase)`로 감싸면:

- 부모 리렌더로 인한 재렌더는 **차단**
- 남는 리렌더 원인 = **Context value 참조 변경**뿐
- → `useMemo`의 효과가 배지 숫자로 **가시화**됨

> **정리:** 이 artifact에서 memo는 "실무 필수 조합"을 가르치기보다, **useMemo 효과를 관찰 가능하게 만드는 실험 장치**입니다.

---

## 9. 파일별 구현 설명

### `src/App.jsx`

- **역할:** 실험의 **조작 패널 + state + Provider**
- **핵심 로직:**
  - `counter`로 theme과 무관한 리렌더 유발
  - `useMemoEnabled`로 inline vs memo value 전환
  - `ThemeContext.Provider`로 value 하위 전달
- **UI:** BEFORE/AFTER 토글, App 렌더 배지, counter 버튼

### `src/context/ThemeContext.jsx`

- **역할:** Context **정의 + 소비 훅**
- `ThemeContext` — Provider/Consumer 연결
- `useTheme()` — `useContext` 래퍼, Provider 밖에서 쓰면 에러

### `src/components/ThemeConsumer.jsx`

- **역할:** Context **구독자** + theme UI
- `ThemeConsumerBase` — 실제 UI·훅 사용
- `export const ThemeConsumer = memo(ThemeConsumerBase)` — 관찰 대상 고정

### `src/hooks/useRenderCount.js`

- **역할:** 리렌더 **가시화**
- `useRef`로 카운트 누적 (리렌더마다 +1, state 아님 → 무한 루프 없음)
- `console.log`로 DevTools에서도 추적

### `src/index.css`

- 다크 톤 패널 UI, `.badge`, `.toggle-group`, `.hint` 등
- 학습 UI에 집중, 디자인 시스템 의존 없음

---

## 10. 구현 패턴 (실무 적용)

### BEFORE — 흔한 실수

```jsx
<ThemeContext.Provider value={{ theme, setTheme }}>
  <SomeConsumer />
</ThemeContext.Provider>
```

부모가 다른 이유로 리렌더될 때마다 **새 객체** → Context 구독자 전원 깨어남.

### AFTER — 권장 패턴

```jsx
const value = useMemo(() => ({ theme, setTheme }), [theme])

<ThemeContext.Provider value={value}>
  <SomeConsumer />
</ThemeContext.Provider>
```

theme이 바뀔 때만 value 참조가 바뀜.

### 함께 기억할 것

| 주제 | 내용 |
|------|------|
| useMemo의 역할 | **참조 안정화** (렌더 자체를 막지 않음) |
| Context 트리거 | value **참조** 변경 시 구독자 리렌더 |
| memo와의 관계 | 소비자가 memo이거나, 부모 리렌더가 전파되지 않을 때 효과가 드러남 |
| deps | `[theme]` — theme 외 값이 value에 들어가면 deps에 추가 |

---

## 11. Artifact 설계 원칙

1. **한 가지 변수만:** useMemo ON/OFF만 바꾸고 나머지는 고정
2. **인과 분리:** counter(theme 무관) vs theme 버튼(theme 관련) 두 축
3. **숫자로 증명:** 배지 + 콘솔로 "느낌"이 아닌 "측정"
4. **최소 파일:** Context 1개, Consumer 1개 — 부가 개념 최소화
5. **memo는 관찰용:** useMemo 설명을 가리지 않도록 Consumer에만 적용

---

## 12. 한계와 주의

- **축소된 모델:** 실제 앱은 Provider depth, 여러 Consumer, 다른 state가 섞여 있음
- **memo 전제:** Consumer에 memo가 있어야 이 데모의 BEFORE/AFTER 비교가 성립
- **StrictMode:** `main.jsx`에서 현재 `<StrictMode>` 미사용 — 개발 중 이중 렌더 없음. 다른 프로젝트에서 StrictMode 켜면 리렌더 카운트가 2씩 올라갈 수 있음
- **useMemo 남용 금지:** 모든 객체에 붙일 필요 없음. **Context value, 무거운 계산, memo 자식에 넘기는 props** 등 참조 안정이 필요한 곳에만

---

## 13. 확장 학습 경로

| 순서 | 폴더 | 다음 질문 |
|------|------|----------|
| 01 (현재) | useMemo | value 참조를 안정화했는데도 왜 memo가 필요할까? |
| 02 | react-memo | props가 같을 때 컴포넌트 리렌더를 어떻게 건너뛸까? |
| 03 | provider-split | 로직을 파일로 어떻게 나눌까? (최적화 아님) |
| 04 | domain-split | Context 자체를 도메인별로 나누면? |
| 05 | read-write-split | 읽기와 변경을 Context로 분리하면? |

---

## 14. 요약

**01-usememo**는 Context Provider `value`에 `useMemo`를 쓰는 이유를 **counter 버튼 하나**로 체험하는 interactive artifact입니다.

- **목적:** "같은 theme인데 value 참조만 바뀌어도 Consumer가 깨어난다"는 사실을 몸으로 익히기
- **구조:** `App`(실험 조작) → `Provider`(value) → `ThemeConsumer`(관찰)
- **핵심 구현:** `inlineValue` vs `useMemo` + `memo(ThemeConsumer)` + `useRenderCount`
- **성공 기준:** AFTER 모드에서 counter +1 시 ThemeConsumer 렌더 배지가 **오르지 않음**
