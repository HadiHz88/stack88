import { describe, expect, it } from 'vitest';

import { toImageUpload } from './image-uploads.mapper.js';

const upload = {
  url: 'https://storage.example.com/avatars/ada.webp?signature=abc',
  method: 'PUT' as const,
  headers: { 'content-type': 'image/webp' },
  expiresAt: new Date('2026-08-25T10:05:00.000Z'),
};

describe('toImageUpload', () => {
  it('turns a signed upload into the upload a client sends', () => {
    expect(toImageUpload('users/ada/avatar.webp', upload)).toEqual({
      key: 'users/ada/avatar.webp',
      url: upload.url,
      method: 'PUT',
      headers: upload.headers,
      expiresAt: '2026-08-25T10:05:00.000Z',
    });
  });

  it('rejects a signed upload whose URL is not a URL', () => {
    expect(() => toImageUpload('users/ada/avatar.webp', { ...upload, url: 'nope' })).toThrow(/url/);
  });
});
