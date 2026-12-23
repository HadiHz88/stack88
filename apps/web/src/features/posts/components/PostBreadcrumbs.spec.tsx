import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { i18n } from '$/lib/i18n/i18n';

import { PostBreadcrumbs } from './PostBreadcrumbs';

const callEndpointMock = vi.fn<() => Promise<unknown>>();

vi.mock('$/lib/api-client', () => ({ callEndpoint: () => callEndpointMock() }));

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={to}>{children}</a>
  ),
}));

function renderTrail(current?: string) {
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <I18nextProvider i18n={i18n}>
        <PostBreadcrumbs current={current} slug="hello-world" />
      </I18nextProvider>
    </QueryClientProvider>,
  );
}

function crumbs(): (string | null)[] {
  const trail = within(screen.getByRole('navigation', { name: 'Breadcrumb' }));

  return trail.getAllByRole('listitem').map((item) => item.textContent);
}

beforeEach(() => {
  callEndpointMock.mockReset();
  callEndpointMock.mockResolvedValue({ title: 'Hello world' });
});

describe('PostBreadcrumbs', () => {
  it('ends with the title of the post being read', async () => {
    renderTrail();

    await waitFor(() => expect(crumbs()).toEqual(['Home', 'Posts', 'Hello world']));
    expect(screen.getByText('Hello world')).toHaveAttribute('aria-current', 'page');
  });

  it('links back to the post from its editor', async () => {
    renderTrail('Edit post');

    expect(await screen.findByRole('link', { name: 'Hello world' })).toBeInTheDocument();
    expect(crumbs()).toEqual(['Home', 'Posts', 'Hello world', 'Edit post']);
  });

  it('leaves the title out when the post does not load', async () => {
    callEndpointMock.mockRejectedValue(new Error('Not found'));
    renderTrail('Edit post');

    await waitFor(() => expect(callEndpointMock).toHaveBeenCalled());
    expect(crumbs()).toEqual(['Home', 'Posts', 'Edit post']);
  });
});
