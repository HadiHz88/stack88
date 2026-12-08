import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { AuthErrorPayload, SignInInput } from '$/features/auth/model/auth.types';
import { i18n } from '$/lib/i18n/i18n';

import { SignInForm } from './SignInForm';

const signInEmailMock =
  vi.fn<(input: SignInInput) => Promise<{ data?: unknown; error: AuthErrorPayload | null }>>();
const navigateMock = vi.fn<(options: unknown) => Promise<void>>();

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={to}>{children}</a>
  ),
  useNavigate: () => navigateMock,
}));

vi.mock('$/features/auth/api/auth-client', () => ({
  authClient: {
    getSession: () => Promise.resolve({ data: null, error: null }),
    signIn: {
      email: (input: SignInInput) => signInEmailMock(input),
    },
  },
}));

function renderForm() {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <SignInForm redirect={undefined} />
      </I18nextProvider>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  signInEmailMock.mockReset();
  signInEmailMock.mockResolvedValue({ error: null });
  navigateMock.mockReset();
  navigateMock.mockResolvedValue();
});

describe('SignInForm', () => {
  it('shows localized validation errors and blocks submit on invalid input', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Enter a valid email address.')).toBeInTheDocument();
    expect(screen.getByText('Enter your password.')).toBeInTheDocument();
    expect(signInEmailMock).not.toHaveBeenCalled();
  });

  it('submits validated credentials through useSignIn', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.type(screen.getByLabelText('Password'), 'secret-pass');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(signInEmailMock).toHaveBeenCalledWith({
      email: 'ada@example.com',
      password: 'secret-pass',
    });
  });

  it('renders an alert when authentication fails', async () => {
    signInEmailMock.mockResolvedValue({
      error: {
        code: 'INVALID_EMAIL_OR_PASSWORD',
        message: 'Invalid email or password',
        status: 401,
      },
    });
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.type(screen.getByLabelText('Password'), 'wrong-pass');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Email or password is incorrect.');
  });

  async function submitValidCredentials() {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText('Email'), 'ada@example.com');
    await user.type(screen.getByLabelText('Password'), 'secret-pass');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
  }

  it('moves on to the second step when the account has two-step verification', async () => {
    signInEmailMock.mockResolvedValue({
      data: { twoFactorRedirect: true, twoFactorMethods: ['totp', 'otp'] },
      error: null,
    });

    await submitValidCredentials();

    await vi.waitFor(() =>
      expect(navigateMock).toHaveBeenCalledWith({
        to: '/sign-in/two-factor',
        search: { redirect: undefined },
      }),
    );
  });

  it('sends an unconfirmed account to the email confirmation page', async () => {
    signInEmailMock.mockResolvedValue({
      error: { code: 'EMAIL_NOT_VERIFIED', message: 'Email not verified', status: 403 },
    });

    await submitValidCredentials();

    await vi.waitFor(() =>
      expect(navigateMock).toHaveBeenCalledWith({
        to: '/verify-email',
        search: { email: 'ada@example.com', redirect: undefined },
      }),
    );
  });
});
