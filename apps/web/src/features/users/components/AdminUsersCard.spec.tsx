import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { AdminUser, AdminUsersSearch } from '$/features/users/model/admin-users.types';
import { i18n } from '$/lib/i18n/i18n';
import { AppTableLabels } from '$/shared/components/AppTableLabels';

import { AdminUsersCard } from './AdminUsersCard';

type Endpoint = { method: string; path: string };
type CallOptions = { query?: Record<string, unknown>; body?: unknown };

const callEndpointMock = vi.fn<(endpoint: Endpoint, options?: CallOptions) => Promise<unknown>>();

vi.mock('$/lib/api-client', () => ({
  callEndpoint: (endpoint: Endpoint, options?: CallOptions) => callEndpointMock(endpoint, options),
}));

function callsTo(path: string): (CallOptions | undefined)[] {
  return callEndpointMock.mock.calls
    .filter(([endpoint]) => endpoint.path === path)
    .map(([, options]) => options);
}

const SAMPLE_USERS: AdminUser[] = [
  {
    id: 'admin-1',
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    role: 'admin',
    banned: false,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'user-2',
    name: 'Grace Hopper',
    email: 'grace@example.com',
    role: 'user',
    banned: false,
    createdAt: '2026-02-01T00:00:00.000Z',
    updatedAt: '2026-02-01T00:00:00.000Z',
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
          <AdminUsersCard currentUserId="admin-1" onSearchChange={onSearchChange} search={search} />
        </AppTableLabels>
      </I18nextProvider>
    </QueryClientProvider>,
  );

  return { onSearchChange };
}

beforeEach(() => {
  callEndpointMock.mockReset();
  callEndpointMock.mockImplementation((endpoint) =>
    Promise.resolve(
      endpoint.path === '/v1/users'
        ? { items: SAMPLE_USERS, total: 2, page: 1, pageSize: 20 }
        : { updated: 1 },
    ),
  );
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

    expect(callsTo('/v1/users').at(-1)?.query).toEqual({
      page: 2,
      pageSize: undefined,
      sort: 'name',
      q: 'grace',
      role: 'user',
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
    expect(callsTo('/v1/users/role')).toEqual([]);

    await user.click(within(dialog).getByRole('button', { name: 'Make admin' }));
    expect(callsTo('/v1/users/role')).toEqual([{ body: { userIds: ['user-2'], role: 'admin' } }]);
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
    expect(callsTo('/v1/users/ban')).toEqual([]);

    await user.click(screen.getByRole('button', { name: 'Actions for Grace Hopper' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Ban' }));
    await user.click(
      within(await screen.findByRole('alertdialog', { name: 'Ban Grace Hopper?' })).getByRole(
        'button',
        { name: 'Ban user' },
      ),
    );
    expect(callsTo('/v1/users/ban')).toEqual([{ body: { userIds: ['user-2'] } }]);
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
      expect(callsTo('/v1/users/role')).toEqual([{ body: { userIds: ['user-2'], role: 'admin' } }]),
    );
    await waitFor(() =>
      expect(
        screen.queryByRole('checkbox', { name: 'Select Grace Hopper', checked: true }),
      ).toBeNull(),
    );
  });
});
