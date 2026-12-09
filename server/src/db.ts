import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

/**
 * SQLite 데이터베이스를 열고, todos 테이블이 없으면 만들어 줍니다.
 * - 파일 경로를 주면 그 파일에 저장됩니다 (서버를 꺼도 데이터 유지).
 * - ':memory:'를 주면 메모리에만 저장됩니다 (테스트용, 끝나면 사라짐).
 */
export function openDb(path: string): DatabaseSync {
  if (path !== ':memory:') {
    mkdirSync(dirname(path), { recursive: true });
  }

  const db = new DatabaseSync(path);
  db.exec(`
    CREATE TABLE IF NOT EXISTS todos (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      title      TEXT    NOT NULL,
      completed  INTEGER NOT NULL DEFAULT 0,
      created_at TEXT    NOT NULL
    )
  `);
  return db;
}
