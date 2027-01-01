import {
  bulkResultSchema,
  changeEmailSchema,
  codeSentSchema,
  deleteAccountSchema,
  identityRequirementSchema,
  imageUploadSchema,
  managedUserListQuerySchema,
  managedUserPageSchema,
  requestEmailChangeSchema,
  setUsersRoleSchema,
  updateProfileSchema,
  userImageUpdateSchema,
  userImageUploadRequestSchema,
  userSchema,
  usersSelectionSchema,
} from '@project-manager/schemas';

import { defineEndpoint } from './endpoint.factory.js';

export const usersContract = {
  list: defineEndpoint({
    method: 'GET',
    path: '/v1/users',
    query: managedUserListQuerySchema,
    response: managedUserPageSchema,
  }),
  setRole: defineEndpoint({
    method: 'PUT',
    path: '/v1/users/role',
    body: setUsersRoleSchema,
    response: bulkResultSchema,
  }),
  ban: defineEndpoint({
    method: 'POST',
    path: '/v1/users/ban',
    status: 200,
    body: usersSelectionSchema,
    response: bulkResultSchema,
  }),
  unban: defineEndpoint({
    method: 'POST',
    path: '/v1/users/unban',
    status: 200,
    body: usersSelectionSchema,
    response: bulkResultSchema,
  }),
  me: defineEndpoint({
    method: 'GET',
    path: '/v1/users/me',
    response: userSchema,
  }),
  updateMe: defineEndpoint({
    method: 'PATCH',
    path: '/v1/users/me',
    body: updateProfileSchema,
    response: userSchema,
  }),
  createImageUpload: defineEndpoint({
    method: 'POST',
    path: '/v1/users/me/image/upload',
    status: 200,
    body: userImageUploadRequestSchema,
    response: imageUploadSchema,
  }),
  updateImage: defineEndpoint({
    method: 'PUT',
    path: '/v1/users/me/image',
    body: userImageUpdateSchema,
    response: userSchema,
  }),
  removeImage: defineEndpoint({
    method: 'DELETE',
    path: '/v1/users/me/image',
    response: userSchema,
  }),
  identity: defineEndpoint({
    method: 'GET',
    path: '/v1/users/me/identity',
    response: identityRequirementSchema,
  }),
  sendIdentityCode: defineEndpoint({
    method: 'POST',
    path: '/v1/users/me/identity/code',
    status: 200,
    response: codeSentSchema,
  }),
  requestEmailChange: defineEndpoint({
    method: 'POST',
    path: '/v1/users/me/email/code',
    status: 200,
    body: requestEmailChangeSchema,
    response: codeSentSchema,
  }),
  changeEmail: defineEndpoint({
    method: 'PUT',
    path: '/v1/users/me/email',
    body: changeEmailSchema,
    response: userSchema,
  }),
  // A POST, since a DELETE body is dropped by some proxies and the proof must not go in the URL.
  deleteMe: defineEndpoint({
    method: 'POST',
    path: '/v1/users/me/delete',
    status: 200,
    body: deleteAccountSchema,
    response: userSchema,
  }),
} as const;
