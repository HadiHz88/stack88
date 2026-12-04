import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { AdminUsersSearch } from '$/features/auth/model/admin-users.types';
import type { AdminUser, AdminUsersPage } from '$/features/auth/model/auth.types';
import { i18n } from '$/lib/i18n/i18n';
import { AppTableLabels } from '$/shared/components/AppTableLabels';

import { AdminUsersCard } from './AdminUsersCard';

type ListUsersInput = { query: Record<string, unknown> };

const listUsersMock =
  vi.fn<(input: ListUsersInput) => Promise<{ data: AdminUsersPage; error: null }>>();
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
      listUsers: (input: ListUsersInput) => listUsersMock(input),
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

function renderCard(search: AdminUsersSearch = {}) {
  const onSearchChange = vi.fn<(patch: AdminUsersSearch) => void>();
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  render(
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <AppTableLabels>
          <AdminUsersCard onSearchChange={onSearchChange} search={search} />
        </AppTableLabels>
      </I18nextProvider>
    </QueryClientProvider>,
  );

  return { onSearchChange };
}

beforeEach(() => {
  listUsersMock.mockReset();
  listUsersMock.mockResolvedValue({ data: { users: SAMPLE_USERS, total: 2 }, error: null });
  banUserMock.mockReset();
  banUserMock.mockResolvedValue({ error: null });
  setRoleMock.mockReset();
  setRoleMock.mockResolvedValue({ error: null });
});

describe('AdminUsersCard', () => {
  it('renders users and hides actions on the current admin', async () => {
    renderCard();

    expect(await screen.findByRole('row', { name: /Ada Lovelace/u })).toBeInTheDocument();
    expect(screen.getByRole('row', { name: /Grace Hopper/u })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /^Actions for/u })).toHaveLength(1);
    expect(
      screen.queryByRole('button', { name: 'Actions for Ada Lovelace' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toHaveTextContent('1–2 of 2');
  });

  it('asks the server for the page, sort, search and role in the URL', async () => {
    renderCard({ page: 2, sort: 'name', q: 'grace', role: 'user' });

    await screen.findByRole('row', { name: /Grace Hopper/u });

    expect(listUsersMock.mock.lastCall?.[0].query).toMatchObject({
      offset: 20,
      sortBy: 'name',
      sortDirection: 'asc',
      searchValue: 'grace',
      filterValue: 'user',
    });
    expect(screen.getByRole('columnheader', { name: 'User' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );
  });

  it('writes the search and role filter back to the URL', async () => {
    const user = userEvent.setup();
    const { onSearchChange } = renderCard();

    await user.type(
      await screen.findByRole('searchbox', { name: 'Search by name or email…' }),
      'grace',
    );
    await waitFor(() =>
      expect(onSearchChange).toHaveBeenCalledWith({ q: 'grace', page: undefined }),
    );

    await user.click(screen.getByRole('button', { name: 'Role', expanded: false }));
    await user.click(await screen.findByRole('menuitemradio', { name: 'Admin' }));

    // `search` stays fixed here, so the typed draft is never committed and its debounce can fire
    // again after the role change: the role patch need not be the last call.
    expect(onSearchChange).toHaveBeenCalledWith({ role: 'admin', page: undefined });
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

  it('changes the role of the selected users from the bulk dialog', async () => {
    const user = userEvent.setup();
    renderCard();

    expect(await screen.findByRole('checkbox', { name: 'Select Ada Lovelace' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );

    await user.click(screen.getByRole('checkbox', { name: 'Select Grace Hopper' }));
    await user.click(screen.getByRole('button', { name: 'Change role' }));

    const dialog = await screen.findByRole('dialog', { name: 'Change the role of 1 user' });
    expect(within(dialog).getByRole('radio', { name: 'Admin' })).toBeChecked();

    await user.click(within(dialog).getByRole('button', { name: 'Change role' }));

    await waitFor(() =>
      expect(setRoleMock).toHaveBeenCalledWith({ userId: 'user-2', role: 'admin' }),
    );
    await waitFor(() =>
      expect(
        screen.queryByRole('checkbox', { name: 'Select Grace Hopper', checked: true }),
      ).toBeNull(),
    );
  });
});
