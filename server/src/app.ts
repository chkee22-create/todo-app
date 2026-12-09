import express from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { createTodoRepository } from './todoRepository.js';
import { createTodosRouter } from './routes/todos.js';

/**
 * Express 앱을 만들어 돌려줍니다.
 * DB를 밖에서 받아오기 때문에(주입), 테스트에서는 ':memory:' DB를 넣어서 쓸 수 있습니다.
 */
export function createApp(db: DatabaseSync) {
  const app = express();
  app.use(express.json()); // 요청 본문의 JSON을 req.body로 읽어 줍니다.

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.use('/api/todos', createTodosRouter(createTodoRepository(db)));

  return app;
}
