import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { AuthErrorPayload, TwoFactorInput } from '$/features/auth/model/auth.types';
import { i18n } from '$/lib/i18n/i18n';

import { TwoFactorChallengeForm } from './TwoFactorChallengeForm';

type Result = Promise<{ error: AuthErrorPayload | null }>;

const verifyTotpMock = vi.fn<(input: TwoFactorInput) => Result>();
const verifyBackupCodeMock = vi.fn<(input: TwoFactorInput) => Result>();
const sendOtpMock = vi.fn<() => Result>();
const navigateMock = vi.fn<(options: unknown) => Promise<void>>();

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => navigateMock,
}));

vi.mock('$/features/auth/api/auth-client', () => ({
  authClient: {
    getSession: () => Promise.resolve({ data: null, error: null }),
    twoFactor: {
      verifyTotp: (input: TwoFactorInput) => verifyTotpMock(input),
      verifyOtp: () => Promise.resolve({ error: null }),
      verifyBackupCode: (input: TwoFactorInput) => verifyBackupCodeMock(input),
      sendOtp: () => sendOtpMock(),
    },
  },
}));

function renderForm() {
  const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });

  return render(
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <TwoFactorChallengeForm redirect={undefined} />
      </I18nextProvider>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  verifyTotpMock.mockReset();
  verifyTotpMock.mockResolvedValue({ error: null });
  verifyBackupCodeMock.mockReset();
  verifyBackupCodeMock.mockResolvedValue({ error: null });
  sendOtpMock.mockReset();
  sendOtpMock.mockResolvedValue({ error: null });
  navigateMock.mockReset();
  navigateMock.mockResolvedValue();
});

describe('TwoFactorChallengeForm', () => {
  it('verifies an authenticator code and signs in', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByRole('textbox', { name: 'Code' }), '123456');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Verify' }));

    expect(verifyTotpMock).toHaveBeenCalledWith({ code: '123456', trustDevice: true });
    await vi.waitFor(() => expect(navigateMock).toHaveBeenCalled());
  });

  it('shows a wrong code under the field', async () => {
    verifyTotpMock.mockResolvedValue({
      error: { code: 'INVALID_CODE', message: 'Invalid code', status: 401 },
    });
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByRole('textbox', { name: 'Code' }), '000000');
    await user.click(screen.getByRole('button', { name: 'Verify' }));

    expect(await screen.findByText('This code is incorrect.')).toBeInTheDocument();
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it('switches to backup codes and to an emailed code', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole('button', { name: 'Use a backup code' }));
    await user.type(screen.getByLabelText('Backup code'), 'abcde-fghij');
    await user.click(screen.getByRole('button', { name: 'Verify' }));
    expect(verifyBackupCodeMock).toHaveBeenCalledWith({ code: 'abcde-fghij', trustDevice: false });

    await user.click(screen.getByRole('button', { name: 'Email me a code instead' }));
    expect(sendOtpMock).toHaveBeenCalledTimes(1);
  });
});
