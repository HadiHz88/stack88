import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@stack88/contracts/client';
import type { Category } from '@stack88/schemas';

import { i18n } from '$/lib/i18n/i18n';
import { AppTableLabels } from '$/shared/components/AppTableLabels';

import { CategoriesCard } from './CategoriesCard';

type Endpoint = { method: string; path: string };
type CallOptions = { params?: unknown; body?: unknown };

const callEndpointMock = vi.fn<(endpoint: Endpoint, options?: CallOptions) => Promise<unknown>>();

vi.mock('$/lib/api-client', () => ({
  callEndpoint: (endpoint: Endpoint, options?: CallOptions) => callEndpointMock(endpoint, options),
}));

const NEWS: Category = {
  id: '7c0c4b86-52b5-4a0e-9d5f-0f4a3f0f3a11',
  name: 'News',
  slug: 'news',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

function writes() {
  return callEndpointMock.mock.calls
    .filter(([endpoint]) => endpoint.method !== 'GET')
    .map(([endpoint, options]) => [endpoint.method, options]);
}

function renderCard() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  render(
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <AppTableLabels>
          <CategoriesCard onSearchChange={vi.fn<() => void>()} search={{}} />
        </AppTableLabels>
      </I18nextProvider>
    </QueryClientProvider>,
  );
}

let save: () => Promise<unknown>;

beforeEach(() => {
  save = () => Promise.resolve(NEWS);
  callEndpointMock.mockReset();
  callEndpointMock.mockImplementation(({ method }) =>
    method === 'GET' ? Promise.resolve({ items: [NEWS], total: 1, page: 1, pageSize: 20 }) : save(),
  );
});

describe('CategoriesCard', () => {
  it('creates a category from the dialog and closes it', async () => {
    const user = userEvent.setup();
    renderCard();

    await user.click(await screen.findByRole('button', { name: 'New category' }));
    const dialog = await screen.findByRole('dialog', { name: 'New category' });
    await user.click(within(dialog).getByRole('button', { name: 'Create category' }));
    expect(await within(dialog).findByText('Enter a name.')).toBeInTheDocument();

    await user.type(within(dialog).getByLabelText('Name'), ' Guides ');
    await user.click(within(dialog).getByRole('button', { name: 'Create category' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(writes()).toEqual([['POST', { body: { name: 'Guides' } }]]);
  });

  it('starts a rename from the current name and keeps the dialog open on a taken one', async () => {
    const user = userEvent.setup();
    save = () =>
      Promise.reject(
        new ApiError({
          status: 409,
          error: 'Conflict',
          errorCode: 'NAME_TAKEN',
          message: 'This name is already taken.',
          sentByApi: true,
        }),
      );
    renderCard();

    await user.click(await screen.findByRole('button', { name: 'Actions for News' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Rename' }));
    const dialog = await screen.findByRole('dialog', { name: 'Rename “News”' });
    const name = within(dialog).getByLabelText('Name');
    expect(name).toHaveValue('News');

    await user.type(name, 's');
    await user.click(within(dialog).getByRole('button', { name: 'Save name' }));

    expect(await within(dialog).findByText('This name is already taken.')).toBeInTheDocument();
    expect(writes()).toEqual([['PATCH', { params: { id: NEWS.id }, body: { name: 'Newss' } }]]);
  });

  it('deletes a category only after confirming', async () => {
    const user = userEvent.setup();
    renderCard();

    await user.click(await screen.findByRole('button', { name: 'Actions for News' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Delete' }));
    const dialog = await screen.findByRole('alertdialog', { name: 'Delete “News”?' });
    expect(writes()).toEqual([]);

    await user.click(within(dialog).getByRole('button', { name: 'Delete category' }));

    await waitFor(() => expect(writes()).toEqual([['DELETE', { params: { id: NEWS.id } }]]));
  });
});
