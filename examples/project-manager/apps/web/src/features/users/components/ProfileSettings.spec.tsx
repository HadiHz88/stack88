import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { describe, expect, it, vi } from 'vitest';

import type { User } from '@project-manager/schemas';

import { i18n } from '$/lib/i18n/i18n';

import { ProfileSettings } from './ProfileSettings';

const ada: User = {
  id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',
  email: 'ada@example.com',
  name: 'Ada Lovelace',
  image: null,
  role: 'user',
  createdAt: '2026-08-25T10:00:00.000Z',
  updatedAt: '2026-08-25T10:00:00.000Z',
};

const getMeMock = vi.fn<() => Promise<User>>();

vi.mock('$/features/users/api/users.api', () => ({
  getMe: () => getMeMock(),
}));

function renderSettings(queryClient: QueryClient) {
  render(
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <ProfileSettings />
      </I18nextProvider>
    </QueryClientProvider>,
  );
}

describe('ProfileSettings', () => {
  it('fills the profile form from the user record', async () => {
    getMeMock.mockResolvedValue(ada);
    renderSettings(new QueryClient({ defaultOptions: { queries: { retry: false } } }));

    expect(await screen.findByLabelText('Name')).toHaveValue('Ada Lovelace');
    expect(screen.getByText('ada@example.com')).toBeInTheDocument();
  });

  it('says when the user record could not be loaded', async () => {
    getMeMock.mockRejectedValue(new Error('offline'));
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    renderSettings(queryClient);

    expect(await screen.findByText('Your profile could not be loaded.')).toBeInTheDocument();
    expect(screen.queryByLabelText('Name')).not.toBeInTheDocument();
  });
});
