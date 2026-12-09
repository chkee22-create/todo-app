import { useEffect, useState } from 'react';
import * as api from './api';
import type { Todo } from './types';
import TodoForm from './components/TodoForm';
import TodoList from './components/TodoList';

/**
 * 앱의 "두뇌" 역할입니다.
 * - 할 일 목록(todos)을 상태로 들고 있고
 * - 서버에 요청을 보낸 뒤, 성공하면 화면의 목록을 갱신합니다.
 */
export default function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 화면이 처음 열릴 때 서버에서 목록을 불러옵니다. (새로고침해도 데이터가 남는 이유)
  useEffect(() => {
    api
      .getTodos()
      .then(setTodos)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  // 서버 요청을 실행하고, 실패하면 에러 메시지를 보여 주는 도우미 함수
  async function run(action: () => Promise<void>) {
    setError(null);
    try {
      await action();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const handleAdd = (title: string) =>
    run(async () => {
      const created = await api.createTodo(title);
      setTodos((prev) => [created, ...prev]);
    });

  const handleUpdate = (id: number, changes: { title?: string; completed?: boolean }) =>
    run(async () => {
      const updated = await api.updateTodo(id, changes);
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)));
    });

  const handleDelete = (id: number) =>
    run(async () => {
      await api.deleteTodo(id);
      setTodos((prev) => prev.filter((t) => t.id !== id));
    });

  const remaining = todos.filter((t) => !t.completed).length;

  return (
    <main className="app">
      <h1>할 일 목록</h1>
      <TodoForm onAdd={handleAdd} />
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {loading ? (
        <p className="info">불러오는 중...</p>
      ) : (
        <>
          <TodoList todos={todos} onUpdate={handleUpdate} onDelete={handleDelete} />
          {todos.length > 0 && (
            <p className="info">
              남은 할 일 {remaining}개 / 전체 {todos.length}개
            </p>
          )}
        </>
      )}
    </main>
  );
}
