import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import * as api from './api';
import type { Todo } from './types';

// 진짜 서버 대신 가짜(mock) api를 씁니다. 그래서 서버를 켜지 않아도 테스트할 수 있습니다.
vi.mock('./api');
const mockedApi = vi.mocked(api);

function makeTodo(overrides: Partial<Todo> = {}): Todo {
  return { id: 1, title: '우유 사기', completed: false, createdAt: '2026-01-01T00:00:00Z', ...overrides };
}

beforeEach(() => {
  vi.resetAllMocks();
});

describe('App', () => {
  it('서버에서 불러온 목록을 보여 준다', async () => {
    mockedApi.getTodos.mockResolvedValue([makeTodo()]);
    render(<App />);
    expect(await screen.findByText('우유 사기')).toBeInTheDocument();
  });

  it('할 일을 추가하면 목록에 보인다', async () => {
    mockedApi.getTodos.mockResolvedValue([]);
    mockedApi.createTodo.mockResolvedValue(makeTodo({ id: 2, title: '운동하기' }));
    render(<App />);

    await userEvent.type(await screen.findByLabelText('새 할 일'), '운동하기');
    await userEvent.click(screen.getByRole('button', { name: '추가' }));

    expect(mockedApi.createTodo).toHaveBeenCalledWith('운동하기');
    expect(await screen.findByText('운동하기')).toBeInTheDocument();
    expect(screen.getByLabelText('새 할 일')).toHaveValue('');
  });

  it('체크하면 완료 표시된다', async () => {
    mockedApi.getTodos.mockResolvedValue([makeTodo()]);
    mockedApi.updateTodo.mockResolvedValue(makeTodo({ completed: true }));
    render(<App />);

    const checkbox = await screen.findByRole('checkbox');
    await userEvent.click(checkbox);

    expect(mockedApi.updateTodo).toHaveBeenCalledWith(1, { completed: true });
    await waitFor(() => expect(checkbox).toBeChecked());
  });

  it('제목을 수정할 수 있다', async () => {
    mockedApi.getTodos.mockResolvedValue([makeTodo()]);
    mockedApi.updateTodo.mockResolvedValue(makeTodo({ title: '두유 사기' }));
    render(<App />);

    await userEvent.click(await screen.findByRole('button', { name: '수정' }));
    const input = screen.getByLabelText('할 일 수정');
    await userEvent.clear(input);
    await userEvent.type(input, '두유 사기');
    await userEvent.click(screen.getByRole('button', { name: '저장' }));

    expect(mockedApi.updateTodo).toHaveBeenCalledWith(1, { title: '두유 사기' });
    expect(await screen.findByText('두유 사기')).toBeInTheDocument();
  });

  it('삭제하면 목록에서 사라진다', async () => {
    mockedApi.getTodos.mockResolvedValue([makeTodo()]);
    mockedApi.deleteTodo.mockResolvedValue(undefined);
    render(<App />);

    await userEvent.click(await screen.findByRole('button', { name: '삭제' }));

    expect(mockedApi.deleteTodo).toHaveBeenCalledWith(1);
    await waitFor(() => expect(screen.queryByText('우유 사기')).not.toBeInTheDocument());
  });

  it('서버 오류가 나면 에러 메시지를 보여 준다', async () => {
    mockedApi.getTodos.mockRejectedValue(new Error('서버에 연결할 수 없습니다'));
    render(<App />);
    expect(await screen.findByRole('alert')).toHaveTextContent('서버에 연결할 수 없습니다');
  });
});
