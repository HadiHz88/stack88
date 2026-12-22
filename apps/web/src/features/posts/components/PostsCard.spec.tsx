import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { PostSummary } from '@stack88/schemas';

import type { PostsSearch } from '$/features/posts/model/posts.types';
import { i18n } from '$/lib/i18n/i18n';
import { AppTableLabels } from '$/shared/components/AppTableLabels';

import { PostsCard } from './PostsCard';

type Endpoint = { method: string; path: string };
type CallOptions = { query?: Record<string, unknown> };

const callEndpointMock = vi.fn<(endpoint: Endpoint, options?: CallOptions) => Promise<unknown>>();

vi.mock('$/lib/api-client', () => ({
  callEndpoint: (endpoint: Endpoint, options?: CallOptions) => callEndpointMock(endpoint, options),
}));

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, params }: { children: React.ReactNode; params: { slug: string } }) => (
    <a href={params.slug}>{children}</a>
  ),
}));

const NEWS = { id: '7c0c4b86-52b5-4a0e-9d5f-0f4a3f0f3a11', name: 'News', slug: 'news' };
const DRAFT: PostSummary = {
  id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',
  title: 'Hello world',
  slug: 'hello-world',
  status: 'draft',
  author: { id: 'author-1', name: 'Ada Lovelace' },
  categories: [NEWS],
  createdAt: '2026-01-01T00:00:00.000Z',
  publishAt: null,
  cover: null,
  updatedAt: '2026-01-01T00:00:00.000Z',
};

function queriesTo(path: string) {
  return callEndpointMock.mock.calls
    .filter(([endpoint]) => endpoint.path === path)
    .map(([, options]) => options?.query);
}

function renderCard(search: PostsSearch = {}) {
  const onSearchChange = vi.fn<(patch: PostsSearch) => void>();
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  render(
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <AppTableLabels>
          <PostsCard onSearchChange={onSearchChange} search={search} />
        </AppTableLabels>
      </I18nextProvider>
    </QueryClientProvider>,
  );

  return { onSearchChange };
}

let posts: PostSummary[];

beforeEach(() => {
  posts = [DRAFT];
  callEndpointMock.mockReset();
  callEndpointMock.mockImplementation(({ path }) =>
    Promise.resolve(
      path === '/v1/categories'
        ? { items: [NEWS], total: 1, page: 1, pageSize: 100 }
        : { items: posts, total: posts.length, page: 1, pageSize: 20 },
    ),
  );
});

describe('PostsCard', () => {
  it('lists published posts by default and offers no status filter', async () => {
    renderCard({ category: 'news' });

    expect(await screen.findByRole('link', { name: 'Hello world' })).toHaveAttribute(
      'href',
      'hello-world',
    );
    expect(queriesTo('/v1/posts')).toEqual([
      { page: undefined, pageSize: undefined, q: undefined, category: 'news', sort: '-createdAt' },
    ]);
    expect(queriesTo('/v1/posts/mine')).toEqual([]);
    expect(screen.queryByRole('button', { name: 'Status' })).not.toBeInTheDocument();
  });

  it('shows a small cover beside the posts that have one', async () => {
    const url = 'http://localhost:3000/v1/posts/covers/ada/lab.png';
    posts = [{ ...DRAFT, cover: { key: 'k', url, alt: 'A lab' } }];
    renderCard();

    // Empty alt: the title beside it already names the post.
    const thumbnail = await screen.findByRole('presentation');
    expect(thumbnail).toHaveAttribute('src', url);
    expect(thumbnail).toHaveAttribute('loading', 'lazy');
  });

  it('asks for your own posts, with their status, in the other scope', async () => {
    renderCard({ scope: 'mine', status: 'draft' });

    expect(await screen.findByRole('row', { name: /Hello world Draft/u })).toBeInTheDocument();
    expect(queriesTo('/v1/posts/mine').at(-1)).toMatchObject({ status: 'draft' });
    expect(queriesTo('/v1/posts')).toEqual([]);
  });

  it('writes the filters to the URL and leaves the status behind with the scope', async () => {
    const user = userEvent.setup();
    const { onSearchChange } = renderCard({ scope: 'mine', status: 'draft' });

    await user.click(await screen.findByRole('combobox', { name: 'Category' }));
    await user.click(await screen.findByRole('option', { name: 'News' }));
    expect(onSearchChange).toHaveBeenLastCalledWith({ category: 'news', page: undefined });

    await user.keyboard('{Escape}');
    await user.click(await screen.findByRole('button', { name: 'Published' }));
    expect(onSearchChange).toHaveBeenLastCalledWith({
      scope: undefined,
      status: undefined,
      page: undefined,
    });
  });

  it('names the category of a shared link, even one the search does not return', async () => {
    callEndpointMock.mockImplementation(({ path }) =>
      Promise.resolve(
        path === '/v1/categories'
          ? { items: [], total: 0, page: 1, pageSize: 20 }
          : { items: posts, total: posts.length, page: 1, pageSize: 20 },
      ),
    );
    renderCard({ category: 'news' });

    expect(await screen.findByRole('combobox', { name: 'Category' })).toHaveTextContent('News');
  });

  it('searches every category on the API, not only the first page', async () => {
    const user = userEvent.setup();
    renderCard();

    await user.click(await screen.findByRole('combobox', { name: 'Category' }));
    await user.keyboard('zebra');

    await vi.waitFor(() => expect(queriesTo('/v1/categories')).toContainEqual({ q: 'zebra' }));
  });

  it('tells an empty list from filters that match nothing', async () => {
    posts = [];
    renderCard({ q: 'nothing' });
    expect(await screen.findByText('No posts match your filters.')).toBeInTheDocument();

    renderCard();
    expect(await screen.findByText('There are no posts here yet.')).toBeInTheDocument();
  });
});
