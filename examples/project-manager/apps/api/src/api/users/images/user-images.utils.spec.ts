import { describe, expect, it } from 'vitest';

import { storedUserImageKey, userImageFileName, userImageUrl } from './user-images.utils.js';

const BASE_URL = 'http://localhost:3000';
const USER_ID = '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13';
const FILE_NAME = '0b8e8a0e-4f3a-4c1e-9a52-3f0d2b7c9e11.png';

describe('userImageFileName', () => {
  it('returns the file name of a key in the user’s folder', () => {
    expect(userImageFileName(USER_ID, `avatars/${USER_ID}/${FILE_NAME}`)).toBe(FILE_NAME);
  });

  it('rejects keys elsewhere, nested, or with a name the API would not pick', () => {
    for (const key of [
      `avatars/other/${FILE_NAME}`,
      `avatars/${USER_ID}/nested/${FILE_NAME}`,
      `avatars/${USER_ID}/photo.png`,
      `avatars/${USER_ID}/${FILE_NAME.replace('.png', '.svg')}`,
    ]) {
      expect(userImageFileName(USER_ID, key)).toBeNull();
    }
  });
});

describe('storedUserImageKey', () => {
  it('maps an image URL this API issued back to its key', () => {
    const url = userImageUrl(BASE_URL, USER_ID, FILE_NAME);

    expect(url).toBe(`${BASE_URL}/v1/users/${USER_ID}/image/${FILE_NAME}`);
    expect(storedUserImageKey(BASE_URL, USER_ID, url)).toBe(`avatars/${USER_ID}/${FILE_NAME}`);
  });

  it('ignores a missing image and URLs from anywhere else', () => {
    expect(storedUserImageKey(BASE_URL, USER_ID, null)).toBeNull();
    expect(storedUserImageKey(BASE_URL, USER_ID, 'https://lh3.example.com/photo.png')).toBeNull();
    expect(
      storedUserImageKey(BASE_URL, USER_ID, `${BASE_URL}/v1/users/${USER_ID}/image/../../x`),
    ).toBeNull();
  });
});
