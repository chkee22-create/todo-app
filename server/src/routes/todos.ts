import { Router } from 'express';
import type { TodoRepository } from '../todoRepository.js';

/** URL의 :id가 1 이상의 정수인지 확인합니다. 아니면 null */
function parseId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/** 제목이 공백이 아닌 문자열인지 확인하고, 앞뒤 공백을 잘라서 돌려줍니다. 아니면 null */
function parseTitle(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const title = raw.trim();
  return title.length > 0 ? title : null;
}

export function createTodosRouter(repo: TodoRepository): Router {
  const router = Router();

  // 목록 조회
  router.get('/', (_req, res) => {
    res.json(repo.list());
  });

  // 추가
  router.post('/', (req, res) => {
    const title = parseTitle(req.body?.title);
    if (!title) {
      res.status(400).json({ error: '할 일 내용(title)을 입력해 주세요.' });
      return;
    }
    res.status(201).json(repo.create(title));
  });

  // 수정 (제목 또는 완료 여부)
  router.patch('/:id', (req, res) => {
    const id = parseId(req.params.id);
    if (!id) {
      res.status(400).json({ error: '잘못된 id입니다.' });
      return;
    }

    const body = req.body ?? {};
    const changes: { title?: string; completed?: boolean } = {};

    if (body.title !== undefined) {
      const title = parseTitle(body.title);
      if (!title) {
        res.status(400).json({ error: '할 일 내용(title)은 비어 있을 수 없습니다.' });
        return;
      }
      changes.title = title;
    }

    if (body.completed !== undefined) {
      if (typeof body.completed !== 'boolean') {
        res.status(400).json({ error: 'completed는 true 또는 false여야 합니다.' });
        return;
      }
      changes.completed = body.completed;
    }

    if (changes.title === undefined && changes.completed === undefined) {
      res.status(400).json({ error: '바꿀 값(title 또는 completed)이 없습니다.' });
      return;
    }

    const updated = repo.update(id, changes);
    if (!updated) {
      res.status(404).json({ error: '해당 할 일을 찾을 수 없습니다.' });
      return;
    }
    res.json(updated);
  });

  // 삭제
  router.delete('/:id', (req, res) => {
    const id = parseId(req.params.id);
    if (!id) {
      res.status(400).json({ error: '잘못된 id입니다.' });
      return;
    }
    if (!repo.remove(id)) {
      res.status(404).json({ error: '해당 할 일을 찾을 수 없습니다.' });
      return;
    }
    res.status(204).end();
  });

  return router;
}
