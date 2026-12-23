import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { i18n } from '$/lib/i18n/i18n';

import { EmailCodeVerifyForm } from './EmailCodeVerifyForm';

const signInEmailOtpMock = vi.fn<(input: unknown) => Promise<{ data: unknown; error: null }>>();
const navigateMock = vi.fn<(options: unknown) => Promise<void>>();

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => navigateMock,
}));

vi.mock('$/features/auth/api/auth-client', () => ({
  authClient: {
    getSession: () => Promise.resolve({ data: null, error: null }),
    signIn: { emailOtp: (input: unknown) => signInEmailOtpMock(input) },
  },
}));

async function enterCode() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <I18nextProvider i18n={i18n}>
        <EmailCodeVerifyForm
          email="ada@example.com"
          onChangeEmail={() => undefined}
          redirect="/settings"
        />
      </I18nextProvider>
    </QueryClientProvider>,
  );
  await userEvent.setup().type(screen.getByRole('textbox', { name: 'Code' }), '123456');
  await vi.waitFor(() => expect(navigateMock).toHaveBeenCalled());
}

beforeEach(() => {
  signInEmailOtpMock.mockReset();
  navigateMock.mockReset();
  navigateMock.mockResolvedValue();
});

describe('EmailCodeVerifyForm', () => {
  it('signs in with the code', async () => {
    signInEmailOtpMock.mockResolvedValue({ data: { token: 'token' }, error: null });

    await enterCode();

    expect(navigateMock).toHaveBeenCalledWith(expect.objectContaining({ to: '/settings' }));
  });

  it('continues to the second step when the account has one', async () => {
    signInEmailOtpMock.mockResolvedValue({ data: { twoFactorRedirect: true }, error: null });

    await enterCode();

    expect(navigateMock).toHaveBeenCalledWith({
      to: '/sign-in/two-factor',
      search: { redirect: '/settings' },
    });
  });
});
