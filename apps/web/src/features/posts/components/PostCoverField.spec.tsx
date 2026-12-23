import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@stack88/contracts/client';
import { POST_COVER_MAX_BYTES, type ImageUpload, type Post } from '@stack88/schemas';

import { i18n } from '$/lib/i18n/i18n';

import { PostForm } from './PostForm';

type Endpoint = { method: string; path: string };
type CallOptions = { body?: { cover?: unknown } };

const callEndpointMock = vi.fn<(endpoint: Endpoint, options?: CallOptions) => Promise<unknown>>();
const uploadToSignedUrlMock = vi.fn<(upload: ImageUpload, file: Blob) => Promise<void>>();

vi.mock('$/lib/api-client', () => ({
  callEndpoint: (endpoint: Endpoint, options?: CallOptions) => callEndpointMock(endpoint, options),
}));

vi.mock('$/lib/signed-upload.utils', () => ({
  uploadToSignedUrl: (upload: ImageUpload, file: Blob) => uploadToSignedUrlMock(upload, file),
}));

vi.mock('@tanstack/react-router', () => ({ useNavigate: () => () => Promise.resolve() }));

const COVER = {
  key: 'covers/ada/old.png',
  url: 'http://localhost:3000/v1/posts/covers/ada/old.png',
  alt: 'A brass engine',
};
const UPLOAD = {
  key: 'covers/ada/new.png',
  url: 'http://localhost:9000/stack88?signed',
  publicUrl: 'http://localhost:3000/v1/posts/covers/ada/new.png',
  method: 'PUT',
  headers: { 'content-type': 'image/png' },
  expiresAt: '2026-12-08T10:15:00.000Z',
};
const POST: Post = {
  id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',
  title: 'Hello world',
  slug: 'hello-world',
  body: '',
  status: 'draft',
  cover: COVER,
  author: { id: 'author-1', name: 'Ada Lovelace' },
  categories: [],
  createdAt: '2026-01-01T00:00:00.000Z',
  publishAt: null,
  updatedAt: '2026-01-01T00:00:00.000Z',
};

let sign: () => Promise<unknown>;
let save: () => Promise<unknown>;

function savedCovers() {
  return callEndpointMock.mock.calls
    .filter(([{ method }]) => method === 'PATCH')
    .map(([, options]) => options?.body?.cover);
}

function imageFile(type = 'image/png', size = 1024): File {
  return new File([new Uint8Array(size)], 'cover', { type });
}

function renderForm(cover: Post['cover'] = COVER) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  render(
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <PostForm post={{ ...POST, cover }} />
      </I18nextProvider>
    </QueryClientProvider>,
  );

  return {
    user: userEvent.setup({ applyAccept: false }),
    picker: screen.getByLabelText<HTMLInputElement>('Cover image', { selector: 'input' }),
  };
}

const saveButton = () => screen.getByRole('button', { name: 'Save post' });
const preview = () => screen.getByRole('img', { name: 'Cover image' });
const altInput = () => screen.queryByRole('textbox', { name: 'Alternative text' });

beforeEach(() => {
  sign = () => Promise.resolve(UPLOAD);
  save = () => Promise.resolve(POST);
  uploadToSignedUrlMock.mockReset().mockResolvedValue();
  callEndpointMock.mockReset().mockImplementation(({ method, path }) => {
    if (method === 'GET') {
      return Promise.resolve({ items: [], total: 0, page: 1, pageSize: 20 });
    }

    return path.endsWith('/upload') ? sign() : save();
  });
});

describe('PostCoverField', () => {
  it('uploads a cover, previews it and saves it with its description', async () => {
    const { user, picker } = renderForm(null);
    const file = imageFile();
    expect(altInput()).not.toBeInTheDocument();

    await user.upload(picker, file);
    await user.type(await screen.findByLabelText('Alternative text'), ' A loom ');
    expect(uploadToSignedUrlMock).toHaveBeenCalledWith(UPLOAD, file);
    expect(preview()).toHaveAttribute('src', UPLOAD.publicUrl);

    await user.click(saveButton());
    await vi.waitFor(() => expect(savedCovers()).toEqual([{ key: UPLOAD.key, alt: 'A loom' }]));
  });

  it('keeps the form from being saved while the file is on its way', async () => {
    let finish: () => void = () => {};
    uploadToSignedUrlMock.mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    const { user, picker } = renderForm();

    await user.upload(picker, imageFile());
    expect(await screen.findByRole('button', { name: 'Uploading…' })).toBeDisabled();
    expect(saveButton()).toBeDisabled();
    await user.type(screen.getByLabelText('Title'), '{Enter}');
    expect(savedCovers()).toEqual([]);

    finish();
    expect(await screen.findByRole('button', { name: 'Change image' })).toBeEnabled();
    expect(saveButton()).toBeEnabled();
  });

  it('asks for a new description with a new image', async () => {
    const { user, picker } = renderForm();
    expect(altInput()).toHaveValue('A brass engine');

    await user.upload(picker, imageFile());

    await vi.waitFor(() => expect(altInput()).toHaveValue(''));
  });

  it('removes the cover and leaves focus on the button that adds one', async () => {
    const { user } = renderForm();

    await user.click(screen.getByRole('button', { name: 'Remove image' }));
    expect(altInput()).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Upload image' })).toHaveFocus();

    await user.click(saveButton());
    await vi.waitFor(() => expect(savedCovers()).toEqual([null]));
  });

  it('refuses a wrong file before sending anything, and keeps the current cover', async () => {
    const { user, picker } = renderForm();

    await user.upload(picker, imageFile('image/svg+xml'));
    expect(await screen.findByText('Choose a PNG, JPEG, WebP or GIF image.')).toBeInTheDocument();

    await user.upload(picker, imageFile('image/png', POST_COVER_MAX_BYTES + 1));
    expect(await screen.findByText('Choose an image of 5 MB or less.')).toBeInTheDocument();

    expect(uploadToSignedUrlMock).not.toHaveBeenCalled();
    expect(preview()).toHaveAttribute('src', COVER.url);
  });

  it('says so when the upload fails, then lets the person try again', async () => {
    const { user, picker } = renderForm(null);
    uploadToSignedUrlMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));

    await user.upload(picker, imageFile());
    expect(
      await screen.findByText('The image could not be uploaded. Try again.'),
    ).toBeInTheDocument();

    await user.upload(picker, imageFile());
    expect(await screen.findByRole('button', { name: 'Change image' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('puts a cover the API no longer has on its field', async () => {
    const message = 'The cover image is no longer available. Upload it again.';
    save = () =>
      Promise.reject(
        new ApiError({
          status: 400,
          error: 'Bad Request',
          errorCode: 'COVER_NOT_FOUND',
          message,
          sentByApi: true,
        }),
      );
    const { user, picker } = renderForm();

    await user.click(saveButton());
    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    expect(screen.getByRole('button', { name: 'Change image' })).toHaveFocus();

    await user.upload(picker, imageFile());
    await vi.waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
  });

  it('caps the description', async () => {
    const { user } = renderForm({ ...COVER, alt: 'a'.repeat(251) });

    await user.click(saveButton());

    expect(await screen.findByText('Use 250 characters or fewer.')).toBeInTheDocument();
    expect(savedCovers()).toEqual([]);
  });
});
