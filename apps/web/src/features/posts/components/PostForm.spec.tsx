import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@stack88/contracts/client';
import type { Post } from '@stack88/schemas';

import { i18n } from '$/lib/i18n/i18n';

import { PostForm } from './PostForm';

type Endpoint = { method: string; path: string };
type CallOptions = { params?: unknown; query?: { q?: string }; body?: unknown };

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
  publishAt: null,
  cover: null,
  updatedAt: '2026-01-01T00:00:00.000Z',
};

// Only a search reaches the last one, as if it sat past the first page.
function categoryPage(q: string) {
  const items =
    q === '' ? CATEGORIES.slice(0, 5) : CATEGORIES.filter(({ name }) => name.includes(q));

  return { items, total: items.length, page: 1, pageSize: 20 };
}

function categoriesInput() {
  return screen.getByRole('combobox', { name: 'Categories' });
}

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
  callEndpointMock.mockImplementation(({ method }, options) =>
    method === 'GET' ? Promise.resolve(categoryPage(options?.query?.q ?? '')) : save(),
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
    await user.click(categoriesInput());
    await user.click(await screen.findByRole('option', { name: 'Topic 2' }));
    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('radio', { name: 'Published' }));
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
            publishAt: null,
            cover: null,
            categoryIds: [CATEGORIES[2]?.id],
          },
        },
      ],
    ]);
  });

  it('edits a post from what it already holds', async () => {
    const user = userEvent.setup();
    renderForm(POST);

    await user.click(screen.getByRole('button', { name: 'Remove Topic 0' }));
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
              publishAt: null,
              cover: null,
              categoryIds: [],
            },
          },
        ],
      ]),
    );
  });

  it('offers the date only when the post is scheduled, and keeps it meanwhile', async () => {
    const user = userEvent.setup();
    renderForm(null);
    const date = screen.getByLabelText('Publish on');
    expect(date).toBeDisabled();

    await user.click(screen.getByRole('radio', { name: 'Schedule for later' }));
    expect(date).toBeEnabled();
    fireEvent.change(date, { target: { value: '2099-01-05T09:30' } });

    await user.click(screen.getByRole('radio', { name: 'Draft' }));
    expect(date).toBeDisabled();
    expect(date).toHaveValue('2099-01-05T09:30');

    await user.type(screen.getByLabelText('Title'), 'Hello world');
    await user.click(screen.getByRole('button', { name: 'Save post' }));
    await vi.waitFor(() =>
      expect(writes()).toMatchObject([['POST', { body: { status: 'draft', publishAt: null } }]]),
    );
  });

  it('asks for a date to come before it schedules a post', async () => {
    const user = userEvent.setup();
    renderForm({ ...POST, status: 'draft' });

    await user.click(screen.getByRole('radio', { name: 'Schedule for later' }));
    await user.click(screen.getByRole('button', { name: 'Save post' }));
    expect(await screen.findByText('Choose a date and time.')).toBeInTheDocument();
    const date = screen.getByLabelText('Publish on');
    expect(date).toHaveFocus();

    fireEvent.change(date, { target: { value: '2020-01-05T09:30' } });
    expect(await screen.findByText('Choose a time in the future.')).toBeInTheDocument();
    expect(writes()).toEqual([]);

    fireEvent.change(date, { target: { value: '2099-01-05T09:30' } });
    await user.click(screen.getByRole('button', { name: 'Save post' }));
    await vi.waitFor(() =>
      expect(writes()).toMatchObject([
        [
          'PATCH',
          { body: { status: 'draft', publishAt: new Date('2099-01-05T09:30').toISOString() } },
        ],
      ]),
    );
  });

  it('opens a scheduled post on its date and sends the same one back', async () => {
    const user = userEvent.setup();
    const publishAt = '2099-01-05T08:30:00.000Z';
    renderForm({ ...POST, status: 'draft', publishAt });

    expect(screen.getByRole('radio', { name: 'Schedule for later' })).toBeChecked();
    expect(screen.getByLabelText('Publish on')).toBeEnabled();

    await user.click(screen.getByRole('button', { name: 'Save post' }));
    await vi.waitFor(() =>
      expect(writes()).toMatchObject([['PATCH', { body: { status: 'draft', publishAt } }]]),
    );
  });

  it('finds a category the first page leaves out by asking the API', async () => {
    const user = userEvent.setup();
    renderForm(null);

    await user.type(categoriesInput(), 'Topic 5');
    expect(await screen.findByText('Searching…')).toBeInTheDocument();
    await user.click(await screen.findByRole('option', { name: 'Topic 5' }));

    expect(screen.getByRole('button', { name: 'Remove Topic 5' })).toBeInTheDocument();
    expect(
      callEndpointMock.mock.calls
        .filter(([endpoint]) => endpoint.method === 'GET')
        .map(([, options]) => options?.query?.q)
        .slice(0, 2),
    ).toEqual(['', 'Topic 5']);
  });

  it('says when no category matches', async () => {
    const user = userEvent.setup();
    renderForm(null);

    await user.type(categoriesInput(), 'zzz');

    expect(await screen.findByText('No categories match your search.')).toBeInTheDocument();
  });

  it('stops at five categories', async () => {
    const user = userEvent.setup();
    renderForm({ ...POST, categories: CATEGORIES.slice(1) });

    await user.click(categoriesInput());

    expect(await screen.findByRole('option', { name: 'Topic 0' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(screen.getByRole('option', { name: 'Topic 4' })).not.toHaveAttribute('aria-disabled');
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
          sentByApi: true,
        }),
      );
    renderForm(POST);

    await user.click(screen.getByRole('button', { name: 'Save post' }));

    expect(await screen.findByText('This name is already taken.')).toBeInTheDocument();
    expect(screen.getByLabelText('Title')).toHaveAttribute('aria-invalid', 'true');
    expect(navigateMock).not.toHaveBeenCalled();
  });
});
