import type { DatabaseSync } from 'node:sqlite';

/** 프론트엔드로 보내는 할 일 모양 */
export interface Todo {
  id: number;
  title: string;
  completed: boolean;
  createdAt: string;
}

/** DB에 실제로 저장된 한 줄(row)의 모양. SQLite에는 boolean이 없어서 0/1로 저장합니다. */
interface TodoRow {
  id: number;
  title: string;
  completed: number;
  created_at: string;
}

function toTodo(row: TodoRow): Todo {
  return {
    id: row.id,
    title: row.title,
    completed: row.completed === 1,
    createdAt: row.created_at,
  };
}

/**
 * SQL 쿼리를 한곳에 모아 둔 객체입니다.
 * 라우트(routes)는 SQL을 직접 쓰지 않고 이 함수들만 호출합니다.
 */
export function createTodoRepository(db: DatabaseSync) {
  return {
    list(): Todo[] {
      const rows = db
        .prepare('SELECT * FROM todos ORDER BY id DESC')
        .all() as unknown as TodoRow[];
      return rows.map(toTodo);
    },

    findById(id: number): Todo | undefined {
      const row = db.prepare('SELECT * FROM todos WHERE id = ?').get(id) as
        | TodoRow
        | undefined;
      return row ? toTodo(row) : undefined;
    },

    create(title: string): Todo {
      const result = db
        .prepare('INSERT INTO todos (title, completed, created_at) VALUES (?, 0, ?)')
        .run(title, new Date().toISOString());
      return this.findById(Number(result.lastInsertRowid))!;
    },

    /** 바꾸고 싶은 값만 넘기면 됩니다. 없는 id면 undefined를 돌려줍니다. */
    update(id: number, changes: { title?: string; completed?: boolean }): Todo | undefined {
      const current = this.findById(id);
      if (!current) return undefined;

      const title = changes.title ?? current.title;
      const completed = changes.completed ?? current.completed;
      db.prepare('UPDATE todos SET title = ?, completed = ? WHERE id = ?').run(
        title,
        completed ? 1 : 0,
        id,
      );
      return this.findById(id);
    },

    /** 삭제에 성공하면 true, 없는 id면 false */
    remove(id: number): boolean {
      const result = db.prepare('DELETE FROM todos WHERE id = ?').run(id);
      return result.changes > 0;
    },
  };
}

export type TodoRepository = ReturnType<typeof createTodoRepository>;
