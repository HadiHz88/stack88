import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { describe, expect, it, vi } from 'vitest';

import { i18n } from '$/lib/i18n/i18n';

import { ProfileGreeting } from './ProfileGreeting';

const getMe = vi.hoisted(() => vi.fn<() => Promise<{ name: string }>>());

vi.mock('$/features/users/api/users.api', () => ({ getMe }));

function renderGreeting() {
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <I18nextProvider i18n={i18n}>
        <ProfileGreeting />
      </I18nextProvider>
    </QueryClientProvider>,
  );
}

describe('ProfileGreeting', () => {
  it('greets the person by name', async () => {
    getMe.mockResolvedValue({ name: 'Ada' });
    renderGreeting();

    expect(await screen.findByRole('heading', { name: 'Hello Ada.' })).toBeInTheDocument();
  });

  it('still titles the page when the profile does not load', async () => {
    getMe.mockRejectedValue(new Error('offline'));
    renderGreeting();
    await vi.waitFor(() => expect(getMe).toHaveBeenCalled());

    expect(screen.getByRole('heading', { name: 'Home' })).toBeInTheDocument();
  });
});
