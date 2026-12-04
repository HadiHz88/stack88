import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { i18n } from '$/lib/i18n/i18n';

import { ChangePasswordForm } from './ChangePasswordForm';

type ChangePasswordRequest = {
  currentPassword: string;
  newPassword: string;
  revokeOtherSessions: boolean;
};

const changePasswordMock =
  vi.fn<(input: ChangePasswordRequest) => Promise<{ error: { message: string } | null }>>();

vi.mock('$/features/auth/api/auth-client', () => ({
  authClient: {
    changePassword: (input: ChangePasswordRequest) => changePasswordMock(input),
  },
}));

function renderForm() {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <ChangePasswordForm />
      </I18nextProvider>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  changePasswordMock.mockReset();
  changePasswordMock.mockResolvedValue({ error: null });
});

describe('ChangePasswordForm', () => {
  it('validates both password fields before submitting', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole('button', { name: 'Update password' }));

    expect(await screen.findByText('Enter your password.')).toBeInTheDocument();
    expect(screen.getByText('Use at least 8 characters.')).toBeInTheDocument();
    expect(changePasswordMock).not.toHaveBeenCalled();
  });

  it('submits current and new passwords and shows success feedback', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText('Current password'), 'old-password');
    await user.type(screen.getByLabelText('New password'), 'new-secure-pass');
    await user.click(screen.getByRole('button', { name: 'Update password' }));

    expect(changePasswordMock).toHaveBeenCalledWith({
      currentPassword: 'old-password',
      newPassword: 'new-secure-pass',
      revokeOtherSessions: false,
    });
    expect(await screen.findByText('Password updated.')).toBeInTheDocument();
  });

  it('renders an alert when password change fails', async () => {
    changePasswordMock.mockResolvedValue({ error: { message: 'Invalid password.' } });
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText('Current password'), 'wrong-password');
    await user.type(screen.getByLabelText('New password'), 'new-secure-pass');
    await user.click(screen.getByRole('button', { name: 'Update password' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid password.');
  });
});
