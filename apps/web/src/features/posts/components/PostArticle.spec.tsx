import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Post } from '@stack88/schemas';

import type { PostViewer } from '$/features/posts/model/posts.types';
import { i18n } from '$/lib/i18n/i18n';

import { PostArticle } from './PostArticle';

type Endpoint = { method: string; path: string };
type CallOptions = { params?: unknown };

const callEndpointMock = vi.fn<(endpoint: Endpoint, options?: CallOptions) => Promise<unknown>>();
const navigateMock = vi.fn<(options: unknown) => Promise<void>>();

vi.mock('$/lib/api-client', () => ({
  callEndpoint: (endpoint: Endpoint, options?: CallOptions) => callEndpointMock(endpoint, options),
}));

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={to}>{children}</a>
  ),
  useNavigate: () => navigateMock,
}));

const POST: Post = {
  id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',
  title: 'Hello world',
  slug: 'hello-world',
  body: 'First line',
  status: 'published',
  author: { id: 'author-1', name: 'Ada Lovelace' },
  categories: [],
  createdAt: '2026-01-01T00:00:00.000Z',
  publishAt: null,
  cover: null,
  updatedAt: '2026-01-01T00:00:00.000Z',
};

function renderArticle(viewer: PostViewer) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  render(
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <PostArticle slug="hello-world" viewer={viewer} />
      </I18nextProvider>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  navigateMock.mockReset();
  callEndpointMock.mockReset();
  callEndpointMock.mockResolvedValue(POST);
});

describe('PostArticle', () => {
  it('shows the post to a reader without the actions', async () => {
    renderArticle({ id: 'reader-1', role: 'user' });

    expect(await screen.findByRole('heading', { name: 'Hello world' })).toBeInTheDocument();
    expect(screen.getByText('First line')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Edit' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
  });

  it('tells the author when a scheduled post goes live', async () => {
    callEndpointMock.mockResolvedValue({
      ...POST,
      status: 'draft',
      publishAt: '2099-01-05T12:30:00.000Z',
    });
    renderArticle({ id: 'author-1', role: 'user' });

    expect(await screen.findByText('Scheduled')).toBeInTheDocument();
    expect(screen.getByText(/^Goes live on January \d+, 2099/)).toBeInTheDocument();
    expect(screen.queryByText('Draft')).not.toBeInTheDocument();
  });

  it('lets the author unpublish with one switch, sending nothing but the status', async () => {
    const user = userEvent.setup();
    renderArticle({ id: 'author-1', role: 'user' });

    const published = await screen.findByRole('switch', { name: 'Published' });
    expect(published).toBeChecked();

    callEndpointMock.mockResolvedValue({ ...POST, status: 'draft' });
    await user.click(published);

    await vi.waitFor(() => expect(published).not.toBeChecked());
    expect(callEndpointMock).toHaveBeenCalledWith(expect.objectContaining({ method: 'PATCH' }), {
      params: { id: POST.id },
      body: { status: 'draft' },
    });
  });

  it('puts the switch back when the change is refused', async () => {
    const user = userEvent.setup();
    renderArticle({ id: 'author-1', role: 'user' });
    const published = await screen.findByRole('switch', { name: 'Published' });

    callEndpointMock.mockRejectedValue(new Error('Offline'));
    await user.click(published);

    await vi.waitFor(() => expect(published).toBeChecked());
  });

  it('keeps the switch from an admin, who would lose sight of someone else’s draft', async () => {
    renderArticle({ id: 'admin-1', role: 'admin' });

    expect(await screen.findByRole('button', { name: 'Delete' })).toBeInTheDocument();
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
  });

  it('shows the cover with its description, and hides a decorative one from screen readers', async () => {
    const url = 'http://localhost:3000/v1/posts/covers/ada/lab.png';
    callEndpointMock.mockResolvedValue({ ...POST, cover: { key: 'k', url, alt: 'A lab' } });
    renderArticle({ id: 'reader-1' });
    expect(await screen.findByRole('img', { name: 'A lab' })).toHaveAttribute('src', url);
    cleanup();

    callEndpointMock.mockResolvedValue({ ...POST, cover: { key: 'k', url, alt: '' } });
    renderArticle({ id: 'reader-1' });
    expect(await screen.findByRole('presentation')).toHaveAttribute('src', url);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('deletes the post only after its author confirms, then leaves the page', async () => {
    const user = userEvent.setup();
    renderArticle({ id: 'author-1', role: 'user' });

    await user.click(await screen.findByRole('button', { name: 'Delete' }));
    const dialog = await screen.findByRole('alertdialog', { name: 'Delete “Hello world”?' });
    expect(callEndpointMock.mock.calls.some(([{ method }]) => method === 'DELETE')).toBe(false);

    await user.click(within(dialog).getByRole('button', { name: 'Delete post' }));

    await vi.waitFor(() =>
      expect(navigateMock).toHaveBeenCalledWith({ to: '/posts', replace: true }),
    );
    expect(callEndpointMock).toHaveBeenLastCalledWith(
      expect.objectContaining({ method: 'DELETE' }),
      { params: { id: POST.id } },
    );
  });
});
