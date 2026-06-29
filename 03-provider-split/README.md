# 03-provider-split: Responsibility Separation 데모

이 데모는 Context 관련 상태와 가공 및 액션 비즈니스 로직을 전용 Provider 파일(`WorkspaceProvider.jsx`)로 분리함으로써, App 컴포넌트의 책임을 비우고 유지보수성과 재사용성을 극대화하는 코드 구조를 실습하는 프로젝트입니다.

## 실행 방법

1. 의존성 설치:
   ```bash
   npm install
   ```

2. 개발 서버 구동:
   ```bash
   npm run dev
   ```

3. 브라우저에서 `http://localhost:5175` 접속 후 동작 확인.
