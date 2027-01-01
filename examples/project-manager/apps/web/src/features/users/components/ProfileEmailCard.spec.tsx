import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@project-manager/contracts/client';
import { ERROR_CODES, type IdentityRequirement } from '@project-manager/schemas';
import { toast } from '@project-manager/ui';

import { i18n } from '$/lib/i18n/i18n';

import { ProfileEmailCard } from './ProfileEmailCard';

type Endpoint = { method: string; path: string };

const NEW_EMAIL = 'ada.lovelace@example.com';

const callEndpointMock = vi.fn<(endpoint: Endpoint, options?: unknown) => Promise<unknown>>();

vi.mock('$/lib/api-client', () => ({
  callEndpoint: (endpoint: Endpoint, options?: unknown) => callEndpointMock(endpoint, options),
}));

function answer(replies: Record<string, () => unknown>) {
  callEndpointMock.mockImplementation(({ method, path }) => {
    const reply = replies[`${method} ${path}`];
    if (reply === undefined) {
      throw new Error(`Unexpected call: ${method} ${path}`);
    }
    return Promise.resolve(reply());
  });
}

const ada = { id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13', name: 'Ada', email: 'ada@example.com' };

const replies = (requirement: IdentityRequirement) => ({
  'GET /v1/users/me': () => ada,
  'GET /v1/users/me/identity': () => requirement,
  'POST /v1/users/me/identity/code': () => ({ expiresInMinutes: 10 }),
  'POST /v1/users/me/email/code': () => ({ expiresInMinutes: 10 }),
  'PUT /v1/users/me/email': () => ({ ...ada, email: NEW_EMAIL }),
});

const refuse = (errorCode: string, message: string) => () =>
  Promise.reject(
    new ApiError({ status: 400, error: 'Bad Request', errorCode, message, sentByApi: true }),
  );

function sent(method: string, path: string): unknown {
  return callEndpointMock.mock.calls.findLast(
    ([endpoint]) => endpoint.method === method && endpoint.path === path,
  )?.[1];
}

async function openDialog() {
  const user = userEvent.setup();
  render(
    <QueryClientProvider
      client={
        new QueryClient({
          defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
        })
      }
    >
      <I18nextProvider i18n={i18n}>
        <ProfileEmailCard email="ada@example.com" />
      </I18nextProvider>
    </QueryClientProvider>,
  );
  await user.click(screen.getByRole('button', { name: 'Change email' }));
  const newEmail = await screen.findByLabelText('New email');

  return { user, newEmail };
}

beforeEach(() => {
  callEndpointMock.mockReset();
  vi.spyOn(toast, 'success').mockReturnValue('toast');
});

describe('ProfileEmailCard', () => {
  it('changes the email with the password, then the code from the new address', async () => {
    answer(replies({ factor: 'password', twoFactor: false }));
    const { user, newEmail } = await openDialog();

    await user.type(newEmail, NEW_EMAIL);
    await user.type(screen.getByLabelText('Current password'), 'super-secure-password');
    await user.click(screen.getByRole('button', { name: 'Send the code' }));

    expect(await screen.findByText(/a code is on its way there/)).toHaveTextContent(NEW_EMAIL);
    expect(sent('POST', '/v1/users/me/email/code')).toEqual({
      body: { newEmail: NEW_EMAIL, proof: { password: 'super-secure-password' } },
    });

    await user.click(screen.getByRole('textbox', { name: 'Code from your email' }));
    await user.paste('042137');

    await vi.waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith(`Your email is now ${NEW_EMAIL}.`),
    );
    expect(sent('PUT', '/v1/users/me/email')).toEqual({
      body: { newEmail: NEW_EMAIL, code: '042137' },
    });
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('asks for what is missing before it calls the API', async () => {
    answer(replies({ factor: 'password', twoFactor: true }));
    const { user } = await openDialog();

    await user.click(screen.getByRole('button', { name: 'Send the code' }));

    expect(await screen.findByText('Enter a valid email address.')).toBeInTheDocument();
    expect(screen.getByText('Enter your password.')).toBeInTheDocument();
    expect(screen.getByText('Enter a code.')).toBeInTheDocument();
    expect(sent('POST', '/v1/users/me/email/code')).toBeUndefined();
  });

  it('shows a refused password on its field', async () => {
    answer({
      ...replies({ factor: 'password', twoFactor: false }),
      'POST /v1/users/me/email/code': refuse(ERROR_CODES.INVALID_PASSWORD, 'Not that one.'),
    });
    const { user, newEmail } = await openDialog();

    await user.type(newEmail, NEW_EMAIL);
    await user.type(screen.getByLabelText('Current password'), 'wrong');
    await user.click(screen.getByRole('button', { name: 'Send the code' }));

    await vi.waitFor(() =>
      expect(screen.getByLabelText('Current password')).toHaveAccessibleDescription(
        'Not that one.',
      ),
    );
  });

  it('confirms an account without a password by a code to its current address', async () => {
    answer(replies({ factor: 'email-code', twoFactor: false }));
    const { user, newEmail } = await openDialog();

    expect(screen.queryByLabelText('Current password')).not.toBeInTheDocument();
    expect(await screen.findByText(/we send a code to ada@example.com/)).toBeInTheDocument();
    await user.type(newEmail, NEW_EMAIL);
    await user.click(screen.getByRole('button', { name: 'Send me a code' }));
    expect(await screen.findByRole('button', { name: 'Send a new code' })).toBeInTheDocument();
    await user.click(screen.getByRole('textbox', { name: 'Code from your email' }));
    await user.paste('042137');
    await user.click(screen.getByRole('button', { name: 'Send the code' }));

    await vi.waitFor(() =>
      expect(sent('POST', '/v1/users/me/email/code')).toEqual({
        body: { newEmail: NEW_EMAIL, proof: { code: '042137' } },
      }),
    );
  });
});
