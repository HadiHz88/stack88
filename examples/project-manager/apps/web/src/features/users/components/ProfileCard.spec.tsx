import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { describe, expect, it, vi } from 'vitest';

import type { User } from '@project-manager/schemas';

import { USERS_QUERY_KEYS } from '$/features/users/model/users.constants';
import { i18n } from '$/lib/i18n/i18n';

import { ProfileCard } from './ProfileCard';

const ada: User = {
  id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',
  email: 'ada@example.com',
  name: 'Ada Lovelace',
  image: null,
  role: 'admin',
  createdAt: '2026-08-25T10:00:00.000Z',
  updatedAt: '2026-08-25T10:00:00.000Z',
};

let seededUser = ada;

vi.mock('$/features/users/api/users.api', () => ({
  getMe: () => Promise.resolve(seededUser),
}));

function renderCard(seed: User) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  seededUser = seed;
  queryClient.setQueryData(USERS_QUERY_KEYS.ME, seed);

  render(
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <ProfileCard />
      </I18nextProvider>
    </QueryClientProvider>,
  );
}

describe('ProfileCard', () => {
  it('shows the user record with a translated role', () => {
    renderCard(ada);

    expect(screen.getByText('Your profile')).toBeInTheDocument();
    expect(screen.getByText('Admin')).toBeInTheDocument();
    expect(screen.queryByText('admin')).not.toBeInTheDocument();
  });

  it('labels a member without admin rights as a user', () => {
    renderCard({ ...ada, role: 'user' });

    expect(screen.getByText('User')).toBeInTheDocument();
  });
});
