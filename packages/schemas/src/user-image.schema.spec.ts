import { describe, expect, it } from 'vitest';

import { USER_IMAGE_MAX_BYTES } from './user-image.constants.js';
import { userImageUploadRequestSchema, userImageUploadSchema } from './user-image.schema.js';

describe('userImageUploadRequestSchema', () => {
  it('accepts a supported image within the size cap', () => {
    const request = { contentType: 'image/png', contentLength: USER_IMAGE_MAX_BYTES };

    expect(userImageUploadRequestSchema.parse(request)).toEqual(request);
  });

  it('rejects types that are not raster images', () => {
    for (const contentType of ['image/svg+xml', 'text/html', 'application/pdf']) {
      expect(() =>
        userImageUploadRequestSchema.parse({ contentType, contentLength: 1024 }),
      ).toThrow();
    }
  });

  it('rejects an empty or oversized file', () => {
    for (const contentLength of [0, USER_IMAGE_MAX_BYTES + 1, 1.5]) {
      expect(() =>
        userImageUploadRequestSchema.parse({ contentType: 'image/png', contentLength }),
      ).toThrow();
    }
  });
});

describe('userImageUploadSchema', () => {
  it('accepts what a signed upload returns, with the expiry as an ISO string', () => {
    const upload = {
      key: 'avatars/user/file.png',
      url: 'http://localhost:3000/storage?key=avatars%2Fuser%2Ffile.png',
      method: 'PUT',
      headers: { 'content-type': 'image/png' },
      expiresAt: '2026-12-08T10:15:00.000Z',
    };

    expect(userImageUploadSchema.parse(upload)).toEqual(upload);
  });
});
