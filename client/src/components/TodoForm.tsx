import { useState, type FormEvent } from 'react';

interface Props {
  onAdd: (title: string) => Promise<void>;
}

/** 새 할 일을 입력하는 칸과 "추가" 버튼 */
export default function TodoForm({ onAdd }: Props) {
  const [title, setTitle] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault(); // 폼 제출 시 페이지가 새로고침되는 기본 동작을 막습니다.
    const trimmed = title.trim();
    if (!trimmed) return;
    await onAdd(trimmed);
    setTitle('');
  }

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <input
        aria-label="새 할 일"
        placeholder="할 일을 입력하세요"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <button type="submit" disabled={!title.trim()}>
        추가
      </button>
    </form>
  );
}
