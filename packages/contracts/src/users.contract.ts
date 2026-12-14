import {
  bulkResultSchema,
  managedUserListQuerySchema,
  managedUserPageSchema,
  setUsersRoleSchema,
  updateProfileSchema,
  userImageUpdateSchema,
  userImageUploadRequestSchema,
  userImageUploadSchema,
  userSchema,
  usersSelectionSchema,
} from '@stack88/schemas';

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
    body: usersSelectionSchema,
    response: bulkResultSchema,
  }),
  unban: defineEndpoint({
    method: 'POST',
    path: '/v1/users/unban',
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
    body: userImageUploadRequestSchema,
    response: userImageUploadSchema,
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
} as const;
