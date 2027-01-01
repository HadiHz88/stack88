import { usersContract } from '@project-manager/contracts';
import type {
  ChangeEmail,
  CodeSent,
  DeleteAccount,
  IdentityRequirement,
  ImageUpload,
  ImageUploadRequest,
  RequestEmailChange,
  UpdateProfile,
  User,
} from '@project-manager/schemas';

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

export function getIdentityRequirement(signal?: AbortSignal): Promise<IdentityRequirement> {
  return callEndpoint(usersContract.identity, { signal });
}

export function sendIdentityCode(): Promise<CodeSent> {
  return callEndpoint(usersContract.sendIdentityCode);
}

export function requestEmailChange(body: RequestEmailChange): Promise<CodeSent> {
  return callEndpoint(usersContract.requestEmailChange, { body });
}

export function changeEmail(body: ChangeEmail): Promise<User> {
  return callEndpoint(usersContract.changeEmail, { body });
}

export function deleteMe(body: DeleteAccount): Promise<User> {
  return callEndpoint(usersContract.deleteMe, { body });
}
