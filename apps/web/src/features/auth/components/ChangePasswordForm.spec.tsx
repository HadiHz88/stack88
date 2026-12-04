import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ChangePasswordInput } from '$/features/auth/model/auth.types';
import { i18n } from '$/lib/i18n/i18n';

import { ChangePasswordForm } from './ChangePasswordForm';

const changePasswordMock = vi.fn<(input: ChangePasswordInput) => void>();
let hookState: { isPending: boolean; isSuccess: boolean; errorMessage: string | null } = {
  isPending: false,
  isSuccess: false,
  errorMessage: null,
};

vi.mock('$/features/auth/hooks/useChangePassword', () => ({
  useChangePassword: () => ({
    changePassword: changePasswordMock,
    isPending: hookState.isPending,
    isSuccess: hookState.isSuccess,
    errorMessage: hookState.errorMessage,
  }),
}));

function renderForm() {
  return render(
    <I18nextProvider i18n={i18n}>
      <ChangePasswordForm />
    </I18nextProvider>,
  );
}

beforeEach(() => {
  changePasswordMock.mockReset();
  hookState = { isPending: false, isSuccess: false, errorMessage: null };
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

  it('submits current and new passwords when valid', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText('Current password'), 'old-password');
    await user.type(screen.getByLabelText('New password'), 'new-secure-pass');
    await user.click(screen.getByRole('button', { name: 'Update password' }));

    expect(changePasswordMock).toHaveBeenCalledWith({
      currentPassword: 'old-password',
      newPassword: 'new-secure-pass',
    });
  });

  it('renders an alert on error', () => {
    hookState = { isPending: false, isSuccess: false, errorMessage: 'Invalid password.' };
    renderForm();

    expect(screen.getByRole('alert')).toHaveTextContent('Invalid password.');
  });
});
