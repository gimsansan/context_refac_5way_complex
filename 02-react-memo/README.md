# 02-react-memo: Component Props Memoization 데모

이 데모는 React.memo를 사용해 부모 컴포넌트 리렌더링 시 props가 동일하면 자식 트리 전체의 리렌더링을 건너뛰는 연쇄적 스킵(Cascading Skip) 현상을 직접 관찰하고 최적화 메커니즘을 학습하는 프로젝트입니다.

## 실행 방법

1. 의존성 설치:
   ```bash
   npm install
   ```

2. 개발 서버 구동:
   ```bash
   npm run dev
   ```

3. 브라우저에서 `http://localhost:5174` 접속 후 동작 확인.
