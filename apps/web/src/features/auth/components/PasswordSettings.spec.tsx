import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { describe, expect, it, vi } from 'vitest';

import { AUTH_QUERY_KEYS } from '$/features/auth/model/auth.constants';
import type { LinkedAccount } from '$/features/auth/model/auth.types';
import { i18n } from '$/lib/i18n/i18n';

import { PasswordSettings } from './PasswordSettings';

const requestPasswordReset = vi.fn<(input: unknown) => Promise<{ error: null }>>(() =>
  Promise.resolve({ error: null }),
);
const listAccounts = vi.fn<() => Promise<{ data: LinkedAccount[]; error: null }>>();

vi.mock('$/features/auth/api/auth-client', () => ({
  authClient: {
    listAccounts: () => listAccounts(),
    requestPasswordReset: (input: unknown) => requestPasswordReset(input),
  },
}));

function renderFor(...providers: string[]) {
  listAccounts.mockResolvedValue({
    data: providers.map((providerId) => ({ id: providerId, providerId })),
    error: null,
  });
  const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  queryClient.setQueryData(AUTH_QUERY_KEYS.SESSION, { user: { email: 'ada@example.com' } });

  return render(
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <PasswordSettings />
      </I18nextProvider>
    </QueryClientProvider>,
  );
}

describe('PasswordSettings', () => {
  it('changes the password of an account that has one, whatever else signs in to it', async () => {
    renderFor('google', 'credential');

    expect(await screen.findByLabelText('Current password')).toBeInTheDocument();
  });

  it('mails a link to choose a first password when there is none', async () => {
    renderFor('google');

    await userEvent.click(await screen.findByRole('button', { name: 'Email me a link' }));

    expect(await screen.findByText('We sent a link to ada@example.com.')).toBeInTheDocument();
    expect(screen.queryByLabelText('Current password')).not.toBeInTheDocument();
    expect(requestPasswordReset).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'ada@example.com' }),
    );
  });
});
