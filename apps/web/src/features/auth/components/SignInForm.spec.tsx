import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { SignInInput } from '$/features/auth/model/auth.types';
import { i18n } from '$/lib/i18n/i18n';

import { SignInForm } from './SignInForm';

const signInMock = vi.fn<(input: SignInInput) => void>();
let hookState: { isPending: boolean; errorMessage: string | null } = {
  isPending: false,
  errorMessage: null,
};

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={to}>{children}</a>
  ),
}));

vi.mock('$/features/auth/hooks/useSignIn', () => ({
  useSignIn: () => ({
    signIn: signInMock,
    isPending: hookState.isPending,
    errorMessage: hookState.errorMessage,
  }),
}));

function renderForm() {
  return render(
    <I18nextProvider i18n={i18n}>
      <SignInForm redirect={undefined} />
    </I18nextProvider>,
  );
}

beforeEach(() => {
  signInMock.mockReset();
  hookState = { isPending: false, errorMessage: null };
});

describe('SignInForm', () => {
  it('shows localized validation errors and blocks submit on invalid input', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Enter a valid email address.')).toBeInTheDocument();
    expect(screen.getByText('Enter your password.')).toBeInTheDocument();
    expect(signInMock).not.toHaveBeenCalled();
  });

  it('submits validated credentials to useSignIn', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.type(screen.getByLabelText('Password'), 'secret-pass');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(signInMock).toHaveBeenCalledWith({
      email: 'ada@example.com',
      password: 'secret-pass',
    });
  });

  it('renders an alert when authentication fails', () => {
    hookState = { isPending: false, errorMessage: 'Invalid credentials.' };
    renderForm();

    expect(screen.getByRole('alert')).toHaveTextContent('Invalid credentials.');
  });
});
