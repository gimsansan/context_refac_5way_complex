# 05-read-write-split: Context Read/Write Splitting 데모

이 데모는 상태값(Value)과 상태 변경 콜백(Actions)을 개별 Context로 분리함으로써, 쓰기만 수행하는 컴포넌트(setter-only)의 불필요 리렌더링을 완전히 차단하는 고급 최적화 기법을 학습하는 프로젝트입니다.

## 실행 방법

1. 의존성 설치:
   ```bash
   npm install
   ```

2. 개발 서버 구동:
   ```bash
   npm run dev
   ```

3. 브라우저에서 `http://localhost:5177` 접속 후 동작 확인.
