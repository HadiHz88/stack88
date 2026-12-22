import { usersContract } from '@stack88/contracts';
import type { ImageUpload, ImageUploadRequest, UpdateProfile, User } from '@stack88/schemas';

import { callEndpoint } from '$/lib/api-client';

export function getMe(signal?: AbortSignal): Promise<User> {
  return callEndpoint(usersContract.me, { signal });
}

export function updateMe(body: UpdateProfile): Promise<User> {
  return callEndpoint(usersContract.updateMe, { body });
}

export function createImageUpload(body: ImageUploadRequest): Promise<ImageUpload> {
  return callEndpoint(usersContract.createImageUpload, { body });
}

export function updateImage(key: string): Promise<User> {
  return callEndpoint(usersContract.updateImage, { body: { key } });
}

export function removeImage(): Promise<User> {
  return callEndpoint(usersContract.removeImage);
}
