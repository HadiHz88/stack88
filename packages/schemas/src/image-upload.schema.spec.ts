import { describe, expect, it } from 'vitest';

import { imageUploadRequestSchema, imageUploadSchema } from './image-upload.schema.js';

const MAX_BYTES = 1024;
const requestSchema = imageUploadRequestSchema(MAX_BYTES);

describe('imageUploadRequestSchema', () => {
  it('accepts a supported image within the size cap', () => {
    const request = { contentType: 'image/png', contentLength: MAX_BYTES };

    expect(requestSchema.parse(request)).toEqual(request);
  });

  it('rejects types that are not raster images', () => {
    for (const contentType of ['image/svg+xml', 'text/html', 'application/pdf']) {
      expect(() => requestSchema.parse({ contentType, contentLength: 10 })).toThrow();
    }
  });

  it('rejects an empty or oversized file', () => {
    for (const contentLength of [0, MAX_BYTES + 1, 1.5]) {
      expect(() => requestSchema.parse({ contentType: 'image/png', contentLength })).toThrow();
    }
  });
});

describe('imageUploadSchema', () => {
  it('accepts what a signed upload returns, with the expiry as an ISO string', () => {
    const upload = {
      key: 'avatars/user/file.png',
      url: 'http://localhost:3000/storage?key=avatars%2Fuser%2Ffile.png',
      method: 'PUT',
      headers: { 'content-type': 'image/png' },
      expiresAt: '2026-12-08T10:15:00.000Z',
    };

    expect(imageUploadSchema.parse(upload)).toEqual(upload);
  });
});
