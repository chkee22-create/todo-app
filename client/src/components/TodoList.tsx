import type { Todo } from '../types';
import TodoItem from './TodoItem';

interface Props {
  todos: Todo[];
  onUpdate: (id: number, changes: { title?: string; completed?: boolean }) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

/** 할 일 목록 전체. 항목 하나하나는 TodoItem이 그립니다. */
export default function TodoList({ todos, onUpdate, onDelete }: Props) {
  if (todos.length === 0) {
    return <p className="info">할 일이 없습니다. 새 할 일을 추가해 보세요!</p>;
  }

  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <TodoItem key={todo.id} todo={todo} onUpdate={onUpdate} onDelete={onDelete} />
      ))}
    </ul>
  );
}
