import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { AdminUser } from '$/features/auth/model/auth.types';
import { i18n } from '$/lib/i18n/i18n';

import { AdminUsersCard } from './AdminUsersCard';

const listUsersMock = vi.fn<() => Promise<{ data: { users: AdminUser[] }; error: null }>>();
const banUserMock = vi.fn<(input: { userId: string }) => Promise<{ error: null }>>();
const setRoleMock = vi.fn<(input: { userId: string; role: string }) => Promise<{ error: null }>>();

vi.mock('$/features/auth/hooks/useSession', () => ({
  useSession: () => ({
    user: { id: 'admin-1', name: 'Ada', email: 'ada@example.com', role: 'admin' },
    session: { id: 's1' },
  }),
}));

vi.mock('$/features/auth/api/auth-client', () => ({
  authClient: {
    admin: {
      listUsers: () => listUsersMock(),
      banUser: (input: { userId: string }) => banUserMock(input),
      unbanUser: (input: { userId: string }) => banUserMock(input),
      setRole: (input: { userId: string; role: string }) => setRoleMock(input),
    },
  },
}));

const SAMPLE_USERS: AdminUser[] = [
  {
    id: 'admin-1',
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    role: 'admin',
    banned: false,
    createdAt: new Date('2026-01-01T00:00:00Z'),
  },
  {
    id: 'user-2',
    name: 'Grace Hopper',
    email: 'grace@example.com',
    role: 'user',
    banned: false,
    createdAt: new Date('2026-02-01T00:00:00Z'),
  },
];

function renderCard() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <AdminUsersCard />
      </I18nextProvider>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  listUsersMock.mockReset();
  listUsersMock.mockResolvedValue({ data: { users: SAMPLE_USERS }, error: null });
  banUserMock.mockReset();
  banUserMock.mockResolvedValue({ error: null });
  setRoleMock.mockReset();
  setRoleMock.mockResolvedValue({ error: null });
});

describe('AdminUsersCard', () => {
  it('renders users, filters by search, and hides actions on the current admin', async () => {
    const user = userEvent.setup();
    renderCard();

    expect(await screen.findByText('Ada Lovelace')).toBeInTheDocument();
    expect(screen.getByText('Grace Hopper')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Ban' })).toHaveLength(1);

    await user.type(screen.getByRole('searchbox'), 'grace');
    expect(screen.queryByText('Ada Lovelace')).not.toBeInTheDocument();
    expect(screen.getByText('Grace Hopper')).toBeInTheDocument();
  });

  it('promotes and bans another user through authClient.admin', async () => {
    const user = userEvent.setup();
    renderCard();

    await user.click(await screen.findByRole('button', { name: 'Make admin' }));
    expect(setRoleMock).toHaveBeenCalledWith({ userId: 'user-2', role: 'admin' });

    await user.click(screen.getByRole('button', { name: 'Ban' }));
    expect(banUserMock).toHaveBeenCalledWith({ userId: 'user-2' });
  });
});
