import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { describe, expect, it, vi } from 'vitest';

import type { AuthConfig } from '@stack88/schemas';

import { AUTH_QUERY_KEYS } from '$/features/auth/model/auth.constants';
import { i18n } from '$/lib/i18n/i18n';

import { SignInMethods } from './SignInMethods';

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={to}>{children}</a>
  ),
  useNavigate: () => vi.fn<() => Promise<void>>(),
}));

vi.mock('$/features/auth/api/auth-client', () => ({ authClient: {} }));

function renderWith(methods: AuthConfig['methods']) {
  const queryClient = new QueryClient();
  queryClient.setQueryData<AuthConfig>(AUTH_QUERY_KEYS.CONFIG, {
    methods,
    emailVerification: 'optional',
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <SignInMethods redirect={undefined} />
      </I18nextProvider>
    </QueryClientProvider>,
  );
}

describe('SignInMethods', () => {
  it('shows the password form with a code and a link as alternatives', () => {
    renderWith(['password', 'email-code', 'magic-link']);

    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Email me a sign-in code' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Email me a sign-in link' })).toBeInTheDocument();
  });

  it('asks for an email to send a code to when passwords are off', () => {
    renderWith(['email-code']);

    expect(screen.queryByLabelText('Password')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send code' })).toBeInTheDocument();
    expect(screen.queryByText('or')).not.toBeInTheDocument();
  });

  it('sends a magic link when that is the only email method', () => {
    renderWith(['magic-link']);

    expect(screen.getByRole('button', { name: 'Email me a link' })).toBeInTheDocument();
  });
});
