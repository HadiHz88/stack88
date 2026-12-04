import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { toast } from '@monostack-kit/ui';

import type { UpdateProfileInput } from '$/features/auth/model/auth.types';
import { i18n } from '$/lib/i18n/i18n';

import { UpdateProfileForm } from './UpdateProfileForm';

const updateUserMock =
  vi.fn<(input: UpdateProfileInput) => Promise<{ error: { message: string } | null }>>();

vi.mock('$/features/auth/hooks/useSession', () => ({
  useSession: () => ({
    user: { id: 'u1', name: 'Ada', email: 'ada@example.com' },
    session: { id: 's1' },
  }),
}));

vi.mock('$/features/auth/api/auth-client', () => ({
  authClient: {
    updateUser: (input: UpdateProfileInput) => updateUserMock(input),
  },
}));

function renderForm() {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <UpdateProfileForm />
      </I18nextProvider>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  updateUserMock.mockReset();
  updateUserMock.mockResolvedValue({ error: null });
  vi.spyOn(toast, 'success').mockReturnValue('toast');
});

describe('UpdateProfileForm', () => {
  it('validates the name field and blocks submit when too short', async () => {
    const user = userEvent.setup();
    renderForm();

    const nameInput = screen.getByLabelText('Name');
    await user.clear(nameInput);
    await user.type(nameInput, 'A');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Enter your name.')).toBeInTheDocument();
    expect(updateUserMock).not.toHaveBeenCalled();
  });

  it('clears the error once the name is fixed', async () => {
    const user = userEvent.setup();
    renderForm();

    const nameInput = screen.getByLabelText('Name');
    await user.clear(nameInput);
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Enter your name.')).toBeInTheDocument();

    await user.type(nameInput, 'Ada Lovelace');

    expect(screen.queryByText('Enter your name.')).not.toBeInTheDocument();
    expect(nameInput).not.toHaveAttribute('aria-invalid');
  });

  it('submits the trimmed name and confirms with a toast', async () => {
    const user = userEvent.setup();
    renderForm();

    const nameInput = screen.getByLabelText('Name');
    await user.clear(nameInput);
    await user.type(nameInput, '  Ada Lovelace  ');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(updateUserMock).toHaveBeenCalledWith({ name: 'Ada Lovelace' });
    await vi.waitFor(() => expect(toast.success).toHaveBeenCalledWith('Profile updated.'));
  });
});
