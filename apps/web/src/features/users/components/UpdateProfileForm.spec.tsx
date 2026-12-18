import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { USER_NAME_MAX_LENGTH } from '@stack88/schemas';
import { toast } from '@stack88/ui';

import { i18n } from '$/lib/i18n/i18n';

import { UpdateProfileForm } from './UpdateProfileForm';

type Endpoint = { method: string; path: string };
type CallOptions = { body?: { name: string } };

const callEndpointMock = vi.fn<(endpoint: Endpoint, options?: CallOptions) => Promise<unknown>>();

vi.mock('$/lib/api-client', () => ({
  callEndpoint: (endpoint: Endpoint, options?: CallOptions) => callEndpointMock(endpoint, options),
}));

function profileUpdates(): (CallOptions | undefined)[] {
  return callEndpointMock.mock.calls
    .filter(([endpoint]) => endpoint.method === 'PATCH' && endpoint.path === '/v1/users/me')
    .map(([, options]) => options);
}

function renderForm() {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <UpdateProfileForm user={{ name: 'Ada', email: 'ada@example.com' }} />
      </I18nextProvider>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  callEndpointMock.mockReset();
  callEndpointMock.mockImplementation((_endpoint, options) =>
    Promise.resolve({
      id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',
      email: 'ada@example.com',
      name: options?.body?.name ?? 'Ada',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    }),
  );
  vi.spyOn(toast, 'success').mockReturnValue('toast');
});

describe('UpdateProfileForm', () => {
  it('validates the name field and blocks submit when too short', async () => {
    const user = userEvent.setup();
    renderForm();

    const nameInput = screen.getByLabelText('Name');
    await user.clear(nameInput);
    await user.type(nameInput, 'A');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Enter your name.')).toBeInTheDocument();
    expect(profileUpdates()).toEqual([]);
  });

  it('says how long a name may be when it is too long', async () => {
    const user = userEvent.setup();
    renderForm();

    const nameInput = screen.getByLabelText('Name');
    await user.clear(nameInput);
    await user.click(nameInput);
    await user.paste('A'.repeat(USER_NAME_MAX_LENGTH + 1));
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(
      await screen.findByText(`Use ${USER_NAME_MAX_LENGTH} characters or fewer.`),
    ).toBeInTheDocument();
    expect(screen.queryByText('Enter your name.')).not.toBeInTheDocument();
    expect(profileUpdates()).toEqual([]);
  });

  it('clears the error once the name is fixed', async () => {
    const user = userEvent.setup();
    renderForm();

    const nameInput = screen.getByLabelText('Name');
    await user.clear(nameInput);
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Enter your name.')).toBeInTheDocument();

    await user.type(nameInput, 'Ada Lovelace');

    expect(screen.queryByText('Enter your name.')).not.toBeInTheDocument();
    expect(nameInput).not.toHaveAttribute('aria-invalid');
  });

  it('submits the trimmed name and confirms with a toast', async () => {
    const user = userEvent.setup();
    renderForm();

    const nameInput = screen.getByLabelText('Name');
    await user.clear(nameInput);
    await user.type(nameInput, '  Ada Lovelace  ');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    await vi.waitFor(() => expect(profileUpdates()).toEqual([{ body: { name: 'Ada Lovelace' } }]));
    await vi.waitFor(() => expect(toast.success).toHaveBeenCalledWith('Profile updated.'));
  });
});
