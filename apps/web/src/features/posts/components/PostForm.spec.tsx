import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@stack88/contracts/client';
import type { Post } from '@stack88/schemas';

import { i18n } from '$/lib/i18n/i18n';

import { PostForm } from './PostForm';

type Endpoint = { method: string; path: string };
type CallOptions = { params?: unknown; body?: unknown };

const callEndpointMock = vi.fn<(endpoint: Endpoint, options?: CallOptions) => Promise<unknown>>();
const navigateMock = vi.fn<(options: unknown) => Promise<void>>();

vi.mock('$/lib/api-client', () => ({
  callEndpoint: (endpoint: Endpoint, options?: CallOptions) => callEndpointMock(endpoint, options),
}));

vi.mock('@tanstack/react-router', () => ({ useNavigate: () => navigateMock }));

const CATEGORIES = Array.from({ length: 6 }, (_, index) => ({
  id: `7c0c4b86-52b5-4a0e-9d5f-0f4a3f0f3a1${index}`,
  name: `Topic ${index}`,
  slug: `topic-${index}`,
}));
const POST: Post = {
  id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',
  title: 'Hello world',
  slug: 'hello-world',
  body: 'First line',
  status: 'published',
  author: { id: 'author-1', name: 'Ada Lovelace' },
  categories: CATEGORIES.slice(0, 1),
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

function writes() {
  return callEndpointMock.mock.calls
    .filter(([endpoint]) => endpoint.method !== 'GET')
    .map(([endpoint, options]) => [endpoint.method, options]);
}

function renderForm(post: Post | null) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  render(
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <PostForm post={post} />
      </I18nextProvider>
    </QueryClientProvider>,
  );
}

let save: () => Promise<unknown>;

beforeEach(() => {
  save = () => Promise.resolve(POST);
  navigateMock.mockReset();
  callEndpointMock.mockReset();
  callEndpointMock.mockImplementation(({ method }) =>
    method === 'GET'
      ? Promise.resolve({ items: CATEGORIES, total: 6, page: 1, pageSize: 100 })
      : save(),
  );
});

describe('PostForm', () => {
  it('asks for a title with something to build a link from', async () => {
    const user = userEvent.setup();
    renderForm(null);

    await user.click(screen.getByRole('button', { name: 'Save post' }));
    expect(await screen.findByText('Enter a title.')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Title'), '!!!');
    expect(await screen.findByText('Use at least one letter or digit.')).toBeInTheDocument();
    expect(writes()).toEqual([]);
  });

  it('creates a post with its status and categories, then opens it', async () => {
    const user = userEvent.setup();
    renderForm(null);

    await user.type(screen.getByLabelText('Title'), 'Hello world');
    await user.type(screen.getByLabelText('Text'), 'First line');
    await user.click(await screen.findByRole('checkbox', { name: 'Topic 2' }));
    await user.click(screen.getByRole('button', { name: 'Published' }));
    await user.click(screen.getByRole('button', { name: 'Save post' }));

    await vi.waitFor(() =>
      expect(navigateMock).toHaveBeenCalledWith({
        to: '/posts/view/$slug',
        params: { slug: 'hello-world' },
      }),
    );
    expect(writes()).toEqual([
      [
        'POST',
        {
          body: {
            title: 'Hello world',
            body: 'First line',
            status: 'published',
            categoryIds: [CATEGORIES[2]?.id],
          },
        },
      ],
    ]);
  });

  it('edits a post from what it already holds', async () => {
    const user = userEvent.setup();
    renderForm(POST);

    await user.click(await screen.findByRole('checkbox', { name: 'Topic 0', checked: true }));
    await user.click(screen.getByRole('button', { name: 'Save post' }));

    await vi.waitFor(() =>
      expect(writes()).toEqual([
        [
          'PATCH',
          {
            params: { id: POST.id },
            body: {
              title: 'Hello world',
              body: 'First line',
              status: 'published',
              categoryIds: [],
            },
          },
        ],
      ]),
    );
  });

  it('stops at five categories', async () => {
    renderForm({ ...POST, categories: CATEGORIES.slice(0, 5) });

    expect(await screen.findByRole('checkbox', { name: 'Topic 5' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(screen.getByRole('checkbox', { name: 'Topic 4' })).not.toHaveAttribute('aria-disabled');
  });

  it('puts a taken title on its field', async () => {
    const user = userEvent.setup();
    save = () =>
      Promise.reject(
        new ApiError({
          status: 409,
          error: 'Conflict',
          errorCode: 'NAME_TAKEN',
          message: 'This name is already taken.',
        }),
      );
    renderForm(POST);

    await user.click(screen.getByRole('button', { name: 'Save post' }));

    expect(await screen.findByText('This name is already taken.')).toBeInTheDocument();
    expect(screen.getByLabelText('Title')).toHaveAttribute('aria-invalid', 'true');
    expect(navigateMock).not.toHaveBeenCalled();
  });
});
