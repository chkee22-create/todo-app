import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createApp } from './app.js';
import { openDb } from './db.js';

const PORT = Number(process.env.PORT ?? 3000);
// server/data/todos.db 파일에 저장됩니다.
const DB_PATH = fileURLToPath(new URL('../data/todos.db', import.meta.url));
// 빌드된 화면 파일 위치 (client/dist)
const CLIENT_DIST = fileURLToPath(new URL('../../client/dist', import.meta.url));

const db = openDb(DB_PATH);
const app = createApp(db);

// 빌드된 화면 파일 제공
app.use(express.static(CLIENT_DIST));

// /api가 아닌 GET 요청은 모두 index.html로 보냄
app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
  res.sendFile(path.join(CLIENT_DIST, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`서버 실행 중: http://localhost:${PORT}`);
  console.log(`DB 파일: ${DB_PATH}`);
});