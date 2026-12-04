import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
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

    expect(await screen.findByRole('row', { name: /Ada Lovelace/u })).toBeInTheDocument();
    expect(screen.getByRole('row', { name: /Grace Hopper/u })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /^Actions for/u })).toHaveLength(1);
    expect(
      screen.queryByRole('button', { name: 'Actions for Ada Lovelace' }),
    ).not.toBeInTheDocument();

    await user.type(screen.getByRole('searchbox'), 'grace');
    expect(screen.queryByRole('row', { name: /Ada Lovelace/u })).not.toBeInTheDocument();
    expect(screen.getByRole('row', { name: /Grace Hopper/u })).toBeInTheDocument();
  });

  it('promotes another user only after confirming', async () => {
    const user = userEvent.setup();
    renderCard();

    await user.click(await screen.findByRole('button', { name: 'Actions for Grace Hopper' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Make admin' }));

    const dialog = await screen.findByRole('alertdialog', { name: 'Make Grace Hopper an admin?' });
    expect(setRoleMock).not.toHaveBeenCalled();

    await user.click(within(dialog).getByRole('button', { name: 'Make admin' }));
    expect(setRoleMock).toHaveBeenCalledWith({ userId: 'user-2', role: 'admin' });
  });

  it('bans another user only after confirming, and cancelling changes nothing', async () => {
    const user = userEvent.setup();
    renderCard();

    await user.click(await screen.findByRole('button', { name: 'Actions for Grace Hopper' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Ban' }));
    await user.click(
      within(await screen.findByRole('alertdialog', { name: 'Ban Grace Hopper?' })).getByRole(
        'button',
        { name: 'Cancel' },
      ),
    );
    expect(banUserMock).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Actions for Grace Hopper' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Ban' }));
    await user.click(
      within(await screen.findByRole('alertdialog', { name: 'Ban Grace Hopper?' })).getByRole(
        'button',
        { name: 'Ban user' },
      ),
    );
    expect(banUserMock).toHaveBeenCalledWith({ userId: 'user-2' });
  });
});
