import { useState, type FormEvent } from 'react';
import type { Todo } from '../types';

interface Props {
  todo: Todo;
  onUpdate: (id: number, changes: { title?: string; completed?: boolean }) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

/**
 * 할 일 한 줄.
 * - 체크박스: 완료/미완료 전환
 * - 수정 버튼(또는 제목 더블클릭): 입력칸으로 바뀌어서 제목 수정
 * - 삭제 버튼: 삭제
 */
export default function TodoItem({ todo, onUpdate, onDelete }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(todo.title);

  function startEdit() {
    setDraft(todo.title);
    setEditing(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    if (trimmed !== todo.title) {
      await onUpdate(todo.id, { title: trimmed });
    }
    setEditing(false);
  }

  if (editing) {
    return (
      <li className="todo-item">
        <form className="edit-form" onSubmit={handleSave}>
          <input
            aria-label="할 일 수정"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && setEditing(false)}
            autoFocus
          />
          <button type="submit" disabled={!draft.trim()}>
            저장
          </button>
          <button type="button" onClick={() => setEditing(false)}>
            취소
          </button>
        </form>
      </li>
    );
  }

  return (
    <li className={`todo-item${todo.completed ? ' done' : ''}`}>
      <label>
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onUpdate(todo.id, { completed: !todo.completed })}
        />
        <span className="title" onDoubleClick={startEdit}>
          {todo.title}
        </span>
      </label>
      <button type="button" onClick={startEdit}>
        수정
      </button>
      <button type="button" className="danger" onClick={() => onDelete(todo.id)}>
        삭제
      </button>
    </li>
  );
}
