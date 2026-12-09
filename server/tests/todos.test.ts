import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { openDb } from '../src/db.js';

// 테스트마다 새 메모리 DB를 써서, 테스트끼리 데이터가 섞이지 않게 합니다.
let app: ReturnType<typeof createApp>;
beforeEach(() => {
  app = createApp(openDb(':memory:'));
});

describe('GET /api/todos', () => {
  it('처음에는 빈 배열을 돌려준다', async () => {
    const res = await request(app).get('/api/todos');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('최신 항목이 먼저 온다', async () => {
    await request(app).post('/api/todos').send({ title: '첫 번째' });
    await request(app).post('/api/todos').send({ title: '두 번째' });
    const res = await request(app).get('/api/todos');
    expect(res.body.map((t: { title: string }) => t.title)).toEqual(['두 번째', '첫 번째']);
  });
});

describe('POST /api/todos', () => {
  it('할 일을 추가한다', async () => {
    const res = await request(app).post('/api/todos').send({ title: '  우유 사기  ' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ id: 1, title: '우유 사기', completed: false });
    expect(typeof res.body.createdAt).toBe('string');
  });

  it.each([{}, { title: '' }, { title: '   ' }, { title: 123 }])(
    '잘못된 입력 %j 이면 400',
    async (body) => {
      const res = await request(app).post('/api/todos').send(body);
      expect(res.status).toBe(400);
    },
  );
});

describe('PATCH /api/todos/:id', () => {
  it('완료 여부를 바꾼다', async () => {
    await request(app).post('/api/todos').send({ title: '운동' });
    const res = await request(app).patch('/api/todos/1').send({ completed: true });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: 1, title: '운동', completed: true });
  });

  it('제목을 바꾼다', async () => {
    await request(app).post('/api/todos').send({ title: '운동' });
    const res = await request(app).patch('/api/todos/1').send({ title: '저녁 운동' });
    expect(res.body).toMatchObject({ title: '저녁 운동', completed: false });
  });

  it('없는 id면 404', async () => {
    const res = await request(app).patch('/api/todos/999').send({ completed: true });
    expect(res.status).toBe(404);
  });

  it.each([
    ['abc', { completed: true }],
    ['1', {}],
    ['1', { title: '' }],
    ['1', { completed: 'yes' }],
  ])('id=%s, body=%j 이면 400', async (id, body) => {
    await request(app).post('/api/todos').send({ title: '운동' });
    const res = await request(app).patch(`/api/todos/${id}`).send(body);
    expect(res.status).toBe(400);
  });
});

describe('DELETE /api/todos/:id', () => {
  it('할 일을 삭제한다', async () => {
    await request(app).post('/api/todos').send({ title: '청소' });
    const res = await request(app).delete('/api/todos/1');
    expect(res.status).toBe(204);
    const list = await request(app).get('/api/todos');
    expect(list.body).toEqual([]);
  });

  it('없는 id면 404', async () => {
    const res = await request(app).delete('/api/todos/999');
    expect(res.status).toBe(404);
  });
});
