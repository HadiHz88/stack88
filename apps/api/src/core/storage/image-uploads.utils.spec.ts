import { describe, expect, it } from 'vitest';

import { imageKey, parseImageKey } from './image-uploads.utils.js';

const ownerId = '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13';
const fileName = '0b8e8a0e-4f3a-4c1e-9a52-3f0d2b7c9e11.png';

describe('parseImageKey', () => {
  it('reads back a key this API picked', () => {
    const key = imageKey('photos', { ownerId, fileName });

    expect(key).toBe(`photos/${ownerId}/${fileName}`);
    expect(parseImageKey('photos', key)).toEqual({ ownerId, fileName });
  });

  it('rejects keys elsewhere, nested, or with a name the API would not pick', () => {
    for (const key of [
      `others/${ownerId}/${fileName}`,
      `photos/other/${fileName}`,
      `photos/${ownerId}/nested/${fileName}`,
      `photos/${ownerId}/${fileName}/../x.png`,
      `photos/${ownerId}/photo.png`,
      `photos/${ownerId}/${fileName.replace('.png', '.svg')}`,
    ]) {
      expect(parseImageKey('photos', key)).toBeNull();
    }
  });
});
