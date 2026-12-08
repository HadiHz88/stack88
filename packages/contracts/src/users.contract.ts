import {
  userImageUpdateSchema,
  userImageUploadRequestSchema,
  userImageUploadSchema,
  userSchema,
} from '@stack88/schemas';

import { defineEndpoint } from './endpoint.factory.js';

export const usersContract = {
  me: defineEndpoint({
    method: 'GET',
    path: '/v1/users/me',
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
