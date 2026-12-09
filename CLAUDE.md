# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 응답 규칙 (항상 지킬 것)
- **항상 한국어로 답한다.** 코드 주석과 사용자에게 보이는 에러 메시지도 한국어로 쓴다.
- **사용자는 초보자다. 초보자도 이해할 수 있게 설명한다.**
  - 무엇을, 왜 바꾸는지를 먼저 쉬운 말로 설명하고 나서 코드를 보여 준다.
  - 전문 용어(예: 미들웨어, 프록시, 모킹)는 처음 나올 때 한 줄로 풀어서 설명한다.
  - 사용자가 직접 입력해야 하는 명령어는 그대로 복사해서 쓸 수 있게 적는다.

## 명령어 (루트 폴더 `todo-app/`에서 실행)
| 하고 싶은 일 | 명령어 |
|---|---|
| 처음 설치 | `npm install` |
| 개발 서버 실행 (백엔드 3000 + 프론트 5173) | `npm run dev` |
| 전체 테스트 | `npm test` |
| 타입 검사 | `npm run typecheck` |
| 서버 테스트만 | `npm test -w server` |
| 테스트 파일 하나만 | `npm test -w server -- tests/todos.test.ts` |
| 이름으로 테스트 하나만 | `npm test -w client -- -t "삭제하면"` |
| 프론트 빌드 | `npm run build -w client` |

npm workspaces를 쓰므로 패키지를 추가할 때는 `npm install <패키지> -w server` 또는 `-w client`처럼 어느 쪽인지 지정한다.

## 아키텍처
요청 흐름은 `client`(React) → Vite 프록시(`/api` → `localhost:3000`) → Express 라우트 → repository → SQLite 순서다.

- **DB는 Node 내장 `node:sqlite`(`DatabaseSync`)를 쓴다.** better-sqlite3 같은 외부 패키지를 추가하지 않는다. 동기(sync) API이므로 `await`가 필요 없다.
- **DB 주입 패턴**: `server/src/app.ts`의 `createApp(db)`는 DB를 인자로 받는다. 실제 실행(`index.ts`)에서는 `server/data/todos.db` 파일을 넘기고, 테스트에서는 `openDb(':memory:')`를 테스트마다 새로 만들어 넘긴다. 그래서 테스트가 실제 데이터를 건드리지 않는다.
- **계층 분리**: SQL은 `server/src/todoRepository.ts`에만 둔다. 입력 검증과 HTTP 상태 코드는 `server/src/routes/todos.ts`에서 처리한다. SQLite의 `completed`(0/1)는 repository에서 boolean으로 바꾼다.
- **`Todo` 타입은 두 군데에 있다**: `server/src/todoRepository.ts`와 `client/src/types.ts`. 필드를 바꿀 때는 두 곳을 모두 고친다.
- **프론트 상태**: `client/src/App.tsx` 한 곳이 목록 상태를 가지고 있고, 서버 요청이 성공한 뒤에 로컬 상태를 갱신한다. 컴포넌트(`components/`)는 props로 콜백만 받는다. 서버 호출은 반드시 `client/src/api.ts`를 거친다.
- **프론트 테스트**는 `vi.mock('./api')`로 api를 가짜로 바꿔서 서버 없이 실행한다.

## API
| 메서드 | 경로 | 본문 | 응답 |
|---|---|---|---|
| GET | /api/todos | - | 200 `Todo[]` (최신순) |
| POST | /api/todos | `{title}` | 201 `Todo` / 400 |
| PATCH | /api/todos/:id | `{title?, completed?}` | 200 `Todo` / 400 / 404 |
| DELETE | /api/todos/:id | - | 204 / 404 |

에러 응답 형식은 `{ "error": "한국어 메시지" }`이고, 프론트의 `api.ts`가 이 메시지를 화면에 그대로 보여 준다.

## 참고
- 데이터 파일 `server/data/todos.db`는 git에서 제외되어 있다. 지우면 데이터가 초기화된다.
- Windows에서 백그라운드로 `npm run dev`를 띄웠다가 멈춰도 node 자식 프로세스가 남아서 3000/5173 포트를 계속 붙잡고 있을 수 있다. 포트 충돌이 나면 남은 node 프로세스가 있는지 먼저 확인한다.
