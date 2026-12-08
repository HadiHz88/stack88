import { describe, expect, it } from 'vitest';

import { USER_IMAGE_MAX_BYTES } from '@stack88/schemas';

import { UserImageFileError } from '$/features/users/model/user-image-file.error';

import { toUserImageUploadRequest } from './user-image.utils';

function problemOf(file: Pick<File, 'type' | 'size'>) {
  try {
    toUserImageUploadRequest(file);
    return null;
  } catch (error) {
    return error instanceof UserImageFileError ? error.problem : error;
  }
}

describe('toUserImageUploadRequest', () => {
  it('describes a supported image for the API', () => {
    expect(toUserImageUploadRequest({ type: 'image/jpeg', size: 1024 })).toEqual({
      contentType: 'image/jpeg',
      contentLength: 1024,
    });
  });

  it('refuses SVG and anything that is not a raster image', () => {
    expect(problemOf({ type: 'image/svg+xml', size: 1024 })).toBe('type');
    expect(problemOf({ type: '', size: 1024 })).toBe('type');
  });

  it('refuses an empty file and one over the cap', () => {
    expect(problemOf({ type: 'image/png', size: 0 })).toBe('size');
    expect(problemOf({ type: 'image/png', size: USER_IMAGE_MAX_BYTES + 1 })).toBe('size');
  });
});
