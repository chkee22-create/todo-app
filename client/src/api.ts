import type { Todo } from './types';

/**
 * 서버와 통신하는 함수들입니다. 화면 코드는 fetch를 직접 쓰지 않고 이 함수들만 씁니다.
 * 요청이 실패하면 서버가 보낸 에러 메시지로 Error를 던집니다.
 */
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.error ?? `요청 실패 (${res.status})`);
  }
  // 204(내용 없음) 응답은 JSON이 없습니다.
  return (res.status === 204 ? undefined : await res.json()) as T;
}

export function getTodos(): Promise<Todo[]> {
  return request('/todos');
}

export function createTodo(title: string): Promise<Todo> {
  return request('/todos', { method: 'POST', body: JSON.stringify({ title }) });
}

export function updateTodo(
  id: number,
  changes: { title?: string; completed?: boolean },
): Promise<Todo> {
  return request(`/todos/${id}`, { method: 'PATCH', body: JSON.stringify(changes) });
}

export function deleteTodo(id: number): Promise<void> {
  return request(`/todos/${id}`, { method: 'DELETE' });
}
