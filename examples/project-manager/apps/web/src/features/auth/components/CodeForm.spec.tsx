import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useCodeVerification } from '$/features/auth/hooks/useCodeVerification';
import { AuthRequestError } from '$/features/auth/model/auth-request.error';
import { i18n } from '$/lib/i18n/i18n';

import { CodeForm } from './CodeForm';

const verify = vi.fn<(code: string) => Promise<void>>();
const onVerified = vi.fn<() => void>();

function Example() {
  const verification = useCodeVerification({ verify, onVerified });

  return <CodeForm pendingLabel="Checking…" submitLabel="Continue" verification={verification} />;
}

function renderForm() {
  const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });

  render(
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <Example />
      </I18nextProvider>
    </QueryClientProvider>,
  );

  return userEvent.setup();
}

describe('CodeForm', () => {
  beforeEach(() => {
    verify.mockReset();
    onVerified.mockReset();
  });

  it('sends the code once its last digit is in', async () => {
    verify.mockResolvedValue();
    const user = renderForm();

    await user.click(screen.getByRole('textbox', { name: 'Code' }));
    await user.keyboard('123456');

    await vi.waitFor(() => expect(onVerified).toHaveBeenCalledOnce());
    expect(verify).toHaveBeenCalledExactlyOnceWith('123456', expect.anything());
  });

  it('empties a wrong code and takes the next one from the first digit', async () => {
    verify.mockRejectedValueOnce(new AuthRequestError({ code: 'INVALID_OTP' }));
    verify.mockResolvedValueOnce();
    const user = renderForm();

    await user.click(screen.getByRole('textbox', { name: 'Code' }));
    await user.keyboard('000000');

    expect(await screen.findByText('This code is incorrect.')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Code' })).toHaveValue('');
    expect(screen.getByRole('textbox', { name: 'Code' })).toHaveFocus();

    await user.keyboard('123456');
    await vi.waitFor(() => expect(onVerified).toHaveBeenCalledOnce());
    expect(verify).toHaveBeenLastCalledWith('123456', expect.anything());
  });

  it('asks for every digit when sent too early', async () => {
    const user = renderForm();

    await user.click(screen.getByRole('textbox', { name: 'Code' }));
    await user.keyboard('123{Enter}');

    expect(await screen.findByText('Enter the 6-digit code.')).toBeInTheDocument();
    expect(verify).not.toHaveBeenCalled();
  });
});
