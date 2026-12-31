import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@project-manager/contracts/client';
import {
  ERROR_CODES,
  type DeleteAccount,
  type IdentityRequirement,
} from '@project-manager/schemas';
import { toast } from '@project-manager/ui';

import { i18n } from '$/lib/i18n/i18n';

import { DeleteAccountCard } from './DeleteAccountCard';

const navigateMock = vi.fn<(options: unknown) => Promise<void>>(() => Promise.resolve());
const requirementMock = vi.fn<() => Promise<IdentityRequirement>>();
const deleteMeMock = vi.fn<(body: DeleteAccount) => Promise<unknown>>();

vi.mock('@tanstack/react-router', () => ({ useNavigate: () => navigateMock }));
vi.mock('$/features/users/api/users.api', () => ({
  getMe: () => Promise.resolve({ email: 'ada@example.com' }),
  getIdentityRequirement: () => requirementMock(),
  sendIdentityCode: vi.fn<() => Promise<unknown>>(),
  deleteMe: (body: DeleteAccount) => deleteMeMock(body),
}));

async function openDialog() {
  const user = userEvent.setup();
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  queryClient.setQueryData(['posts'], ['cached for the old account']);
  render(
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <DeleteAccountCard />
      </I18nextProvider>
    </QueryClientProvider>,
  );
  await user.click(screen.getByRole('button', { name: 'Delete account' }));

  return { user, queryClient, dialog: within(await screen.findByRole('dialog')) };
}

beforeEach(() => {
  navigateMock.mockClear();
  deleteMeMock.mockReset();
  requirementMock.mockResolvedValue({ factor: 'password', twoFactor: true });
  vi.spyOn(toast, 'success').mockReturnValue('toast');
});

describe('DeleteAccountCard', () => {
  it('deletes the account, forgets what was cached and goes to the sign-in page', async () => {
    deleteMeMock.mockResolvedValue({});
    const { user, queryClient, dialog } = await openDialog();

    await user.type(await dialog.findByLabelText('Current password'), 'super-secure-password');
    await user.type(dialog.getByLabelText('Two-step verification code'), '042137');
    await user.click(dialog.getByRole('button', { name: 'Delete for good' }));

    await vi.waitFor(() =>
      expect(navigateMock).toHaveBeenCalledWith({ to: '/sign-in', replace: true }),
    );
    expect(deleteMeMock).toHaveBeenCalledWith({
      proof: { password: 'super-secure-password', twoFactorCode: '042137' },
    });
    expect(queryClient.getQueryData(['posts'])).toBeUndefined();
    expect(toast.success).toHaveBeenCalledWith('Your account has been deleted.');
  });

  it('says why the only admin cannot leave, and stays on the page', async () => {
    requirementMock.mockResolvedValue({ factor: 'password', twoFactor: false });
    deleteMeMock.mockRejectedValue(
      new ApiError({
        status: 409,
        error: 'Conflict',
        errorCode: ERROR_CODES.LAST_ADMIN,
        message: 'You are the only admin.',
        sentByApi: true,
      }),
    );
    const { user, dialog } = await openDialog();

    await user.type(await dialog.findByLabelText('Current password'), 'super-secure-password');
    await user.click(dialog.getByRole('button', { name: 'Delete for good' }));

    expect(await dialog.findByText('You are the only admin.')).toBeInTheDocument();
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it('says when it cannot tell what to ask for', async () => {
    requirementMock.mockRejectedValue(new Error('offline'));
    const { dialog } = await openDialog();

    expect(await dialog.findByText('Something went wrong. Please try again.')).toBeInTheDocument();
    expect(dialog.queryByRole('button', { name: 'Delete for good' })).not.toBeInTheDocument();
  });
});
