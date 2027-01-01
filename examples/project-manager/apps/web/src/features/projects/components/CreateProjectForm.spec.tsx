import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { CreateProjectInput, Project } from '@project-manager/schemas';
import { toast } from '@project-manager/ui';

import { i18n } from '$/lib/i18n/i18n';

import { CreateProjectForm } from './CreateProjectForm';

const createProjectMock = vi.fn<(input: CreateProjectInput) => Promise<Project>>();

vi.mock('$/features/projects/api/projects.api', () => ({
  createProject: (input: CreateProjectInput) => createProjectMock(input),
}));

function renderForm() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <I18nextProvider i18n={i18n}>
        <CreateProjectForm />
      </I18nextProvider>
    </QueryClientProvider>,
  );
}

describe('CreateProjectForm', () => {
  beforeEach(() => {
    createProjectMock.mockReset();
    createProjectMock.mockImplementation(({ name }) =>
      Promise.resolve({
        id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',
        name,
        createdAt: '2026-08-25T10:00:00.000Z',
        updatedAt: '2026-08-25T10:00:00.000Z',
      }),
    );
    vi.spyOn(toast, 'success').mockReturnValue('toast');
  });

  it('asks for a name before it calls the API', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole('button', { name: 'Create project' }));

    expect(await screen.findByText('Enter a project name.')).toBeInTheDocument();
    expect(createProjectMock).not.toHaveBeenCalled();
  });

  it('creates one project after another', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText('Project name'), '  Website {Enter}');
    await vi.waitFor(() => expect(screen.getByLabelText('Project name')).toHaveValue(''));
    await user.type(screen.getByLabelText('Project name'), 'Garden{Enter}');

    await vi.waitFor(() => expect(createProjectMock).toHaveBeenCalledTimes(2));
    expect(createProjectMock.mock.calls).toEqual([[{ name: 'Website' }], [{ name: 'Garden' }]]);
  });
});
