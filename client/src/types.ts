/** 서버(server/src/todoRepository.ts)의 Todo와 같은 모양이어야 합니다. */
export interface Todo {
  id: number;
  title: string;
  completed: boolean;
  createdAt: string;
}
