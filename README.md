# 할 일 목록 (Todo App)

할 일을 추가하고, 수정하고, 삭제하고, 완료 체크를 할 수 있는 웹서비스입니다. 데이터는 SQLite 파일에 저장되기 때문에 새로고침하거나 서버를 다시 켜도 그대로 남아 있습니다.

- 프론트엔드: React + Vite + TypeScript (`client/`)
- 백엔드: Node.js + Express + TypeScript (`server/`)
- DB: SQLite (Node 내장 `node:sqlite`, 파일 위치 `server/data/todos.db`)
- 테스트: Vitest

## 시작하기
Node.js 22.5 이상이 필요합니다. (`node -v`로 확인)

```bash
npm install     # 처음 한 번만
npm run dev     # 서버와 화면을 함께 실행
```

브라우저에서 http://localhost:5173 을 열면 됩니다. 끌 때는 터미널에서 `Ctrl + C`를 누릅니다.

## 테스트
```bash
npm test
```
