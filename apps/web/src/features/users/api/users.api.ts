import { usersContract } from '@stack88/contracts';
import type {
  UpdateProfile,
  User,
  UserImageUpload,
  UserImageUploadRequest,
} from '@stack88/schemas';

import { callEndpoint } from '$/lib/api-client';

export function getMe(signal?: AbortSignal): Promise<User> {
  return callEndpoint(usersContract.me, { signal });
}

export function updateMe(body: UpdateProfile): Promise<User> {
  return callEndpoint(usersContract.updateMe, { body });
}

export function createImageUpload(body: UserImageUploadRequest): Promise<UserImageUpload> {
  return callEndpoint(usersContract.createImageUpload, { body });
}

export function updateImage(key: string): Promise<User> {
  return callEndpoint(usersContract.updateImage, { body: { key } });
}

export function removeImage(): Promise<User> {
  return callEndpoint(usersContract.removeImage);
}

// Straight to the signed URL, which may be a bucket: no API base URL, cookies or JSON.
export async function uploadToSignedUrl(upload: UserImageUpload, file: Blob): Promise<void> {
  const response = await fetch(upload.url, {
    method: upload.method,
    headers: upload.headers,
    body: file,
  });

  if (!response.ok) {
    throw new Error(`The signed upload failed with status ${response.status}`);
  }
}
