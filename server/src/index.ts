import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { openDb } from './db.js';

const PORT = Number(process.env.PORT ?? 3000);
// server/data/todos.db 파일에 저장됩니다.
const DB_PATH = fileURLToPath(new URL('../data/todos.db', import.meta.url));

const db = openDb(DB_PATH);
const app = createApp(db);

app.listen(PORT, () => {
  console.log(`서버 실행 중: http://localhost:${PORT}`);
  console.log(`DB 파일: ${DB_PATH}`);
});
