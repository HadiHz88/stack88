import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@project-manager/contracts/client';
import {
  USER_IMAGE_MAX_BYTES,
  type ImageUpload,
  type ImageUploadRequest,
  type User,
} from '@project-manager/schemas';
import { toast } from '@project-manager/ui';

import { USERS_QUERY_KEYS } from '$/features/users/model/users.constants';
import { i18n } from '$/lib/i18n/i18n';

import { ProfileImageCard } from './ProfileImageCard';

const user: User = {
  id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',
  email: 'ada@example.com',
  name: 'Ada Lovelace',
  image: null,
  role: 'user',
  createdAt: '2026-08-25T10:00:00.000Z',
  updatedAt: '2026-08-25T10:00:00.000Z',
};

const upload: ImageUpload = {
  key: `avatars/${user.id}/0b8e8a0e-4f3a-4c1e-9a52-3f0d2b7c9e11.png`,
  url: 'http://localhost:3000/storage?key=avatars',
  method: 'PUT',
  headers: { 'content-type': 'image/png' },
  expiresAt: '2026-12-08T10:15:00.000Z',
};

const createImageUploadMock = vi.fn<(body: ImageUploadRequest) => Promise<ImageUpload>>();
const uploadToSignedUrlMock = vi.fn<(upload: ImageUpload, file: Blob) => Promise<void>>();
const updateImageMock = vi.fn<(key: string) => Promise<User>>();
const removeImageMock = vi.fn<() => Promise<User>>();
const imageUrl = 'http://localhost:3000/v1/users/u/image/x.png';

let seededUser = user;

vi.mock('$/features/users/api/users.api', () => ({
  getMe: () => Promise.resolve(seededUser),
  createImageUpload: (body: ImageUploadRequest) => createImageUploadMock(body),
  updateImage: (key: string) => updateImageMock(key),
  removeImage: () => removeImageMock(),
}));

vi.mock('$/lib/signed-upload.utils', () => ({
  uploadToSignedUrl: (target: ImageUpload, file: Blob) => uploadToSignedUrlMock(target, file),
}));

function renderCard(seed: User = user) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  seededUser = seed;
  queryClient.setQueryData(USERS_QUERY_KEYS.ME, seed);

  render(
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <ProfileImageCard />
      </I18nextProvider>
    </QueryClientProvider>,
  );

  return { picker: screen.getByLabelText<HTMLInputElement>('Profile photo') };
}

function imageFile(type: string, size: number): File {
  return new File([new Uint8Array(size)], 'photo', { type });
}

beforeEach(() => {
  createImageUploadMock.mockReset().mockResolvedValue(upload);
  uploadToSignedUrlMock.mockReset().mockResolvedValue();
  // The API's answer becomes what the refetch after it returns.
  updateImageMock.mockReset().mockImplementation(() => {
    seededUser = { ...user, image: imageUrl };
    return Promise.resolve(seededUser);
  });
  removeImageMock.mockReset().mockImplementation(() => {
    seededUser = { ...user, image: null };
    return Promise.resolve(seededUser);
  });
  vi.spyOn(toast, 'success').mockReturnValue('toast');
});

describe('ProfileImageCard', () => {
  it('offers to upload a photo and only accepts raster images', () => {
    const { picker } = renderCard();

    expect(screen.getByRole('button', { name: 'Upload photo' })).toBeInTheDocument();
    expect(screen.getByText('PNG, JPEG, WebP or GIF, up to 2 MB.')).toBeInTheDocument();
    expect(picker).toHaveAttribute('accept', 'image/png,image/jpeg,image/webp,image/gif');
  });

  it('offers to change or remove the photo once there is one', () => {
    renderCard({ ...user, image: imageUrl });

    expect(screen.getByRole('button', { name: 'Change photo' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove' })).toBeInTheDocument();
  });

  it('has nothing to remove without a photo', () => {
    renderCard();

    expect(screen.queryByRole('button', { name: 'Remove' })).not.toBeInTheDocument();
  });

  it('removes the photo and confirms with a toast', async () => {
    renderCard({ ...user, image: imageUrl });

    await userEvent.click(screen.getByRole('button', { name: 'Remove' }));

    await vi.waitFor(() => expect(toast.success).toHaveBeenCalledWith('Profile photo removed.'));
    expect(removeImageMock).toHaveBeenCalledOnce();
    expect(await screen.findByRole('button', { name: 'Upload photo' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Remove' })).not.toBeInTheDocument();
  });

  it('says so when the photo could not be removed', async () => {
    renderCard({ ...user, image: imageUrl });
    removeImageMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));

    await userEvent.click(screen.getByRole('button', { name: 'Remove' }));

    expect(
      await screen.findByText('The photo could not be removed. Try again.'),
    ).toBeInTheDocument();
  });

  it('requests a signed upload, sends the file, then confirms the key', async () => {
    const { picker } = renderCard();
    const file = imageFile('image/png', 1024);

    await userEvent.upload(picker, file);

    await vi.waitFor(() => expect(toast.success).toHaveBeenCalledWith('Profile photo updated.'));
    expect(createImageUploadMock).toHaveBeenCalledWith({
      contentType: 'image/png',
      contentLength: 1024,
    });
    expect(uploadToSignedUrlMock).toHaveBeenCalledWith(upload, file);
    expect(updateImageMock).toHaveBeenCalledWith(upload.key);
  });

  it('refuses a file of the wrong type or size before sending anything', async () => {
    const person = userEvent.setup({ applyAccept: false });
    const { picker } = renderCard();

    await person.upload(picker, imageFile('image/svg+xml', 1024));
    expect(await screen.findByText('Choose a PNG, JPEG, WebP or GIF image.')).toBeInTheDocument();

    await person.upload(picker, imageFile('image/png', USER_IMAGE_MAX_BYTES + 1));
    expect(await screen.findByText('Choose an image of 2 MB or less.')).toBeInTheDocument();

    expect(createImageUploadMock).not.toHaveBeenCalled();
  });

  it('shows the API’s message, and a generic one when the upload itself fails', async () => {
    const { picker } = renderCard();
    createImageUploadMock.mockRejectedValueOnce(
      new ApiError({
        status: 400,
        error: 'Bad Request',
        message: 'The request is invalid.',
        sentByApi: true,
      }),
    );

    await userEvent.upload(picker, imageFile('image/png', 1024));
    expect(await screen.findByText('The request is invalid.')).toBeInTheDocument();

    uploadToSignedUrlMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await userEvent.upload(picker, imageFile('image/png', 1024));
    expect(
      await screen.findByText('The photo could not be uploaded. Try again.'),
    ).toBeInTheDocument();
    expect(updateImageMock).not.toHaveBeenCalled();
  });
});
