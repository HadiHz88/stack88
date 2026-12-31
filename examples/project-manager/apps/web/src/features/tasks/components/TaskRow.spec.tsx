import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Task, TaskStatus } from '@project-manager/schemas';
import { toast } from '@project-manager/ui';

import { i18n } from '$/lib/i18n/i18n';

import { TaskRow } from './TaskRow';

const updateTaskStatusMock = vi.fn<(id: string, status: TaskStatus) => Promise<Task>>();

vi.mock('$/features/tasks/api/tasks.api', () => ({
  updateTaskStatus: (id: string, status: TaskStatus) => updateTaskStatusMock(id, status),
}));

const task: Task = {
  id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',
  title: 'Write the copy',
  status: 'todo',
  createdAt: '2026-08-25T10:00:00.000Z',
  updatedAt: '2026-08-25T10:00:00.000Z',
};

function renderRow() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <I18nextProvider i18n={i18n}>
        <TaskRow task={task} />
      </I18nextProvider>
    </QueryClientProvider>,
  );
}

function statusButton(name: string) {
  return screen.getByRole('button', { name });
}

describe('TaskRow', () => {
  beforeEach(() => {
    updateTaskStatusMock.mockReset();
    vi.spyOn(toast, 'error').mockReturnValue('toast');
  });

  it('shows the new status before the API answers', async () => {
    const user = userEvent.setup();
    updateTaskStatusMock.mockReturnValue(new Promise(() => {}));
    renderRow();
    expect(statusButton('To do')).toHaveAttribute('aria-pressed', 'true');

    await user.click(statusButton('Done'));

    expect(updateTaskStatusMock).toHaveBeenCalledWith(task.id, 'done');
    expect(statusButton('Done')).toHaveAttribute('aria-pressed', 'true');
  });

  it('goes back to the saved status when the request fails', async () => {
    const user = userEvent.setup();
    updateTaskStatusMock.mockRejectedValue(new Error('offline'));
    renderRow();

    await user.click(statusButton('Done'));

    await vi.waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(statusButton('To do')).toHaveAttribute('aria-pressed', 'true');
  });
});
