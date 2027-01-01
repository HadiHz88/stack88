import { describe, expect, it } from 'vitest';

import { ImageFileError } from './image-file.error';
import { formatMegabytes, toImageUploadRequest } from './image-file.utils';

const MAX_BYTES = 2048;

function problemOf(file: Pick<File, 'type' | 'size'>) {
  try {
    toImageUploadRequest(file, MAX_BYTES);
    return null;
  } catch (error) {
    return error instanceof ImageFileError ? error.problem : error;
  }
}

describe('toImageUploadRequest', () => {
  it('describes a supported image for the API', () => {
    expect(toImageUploadRequest({ type: 'image/jpeg', size: 1024 }, MAX_BYTES)).toEqual({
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
    expect(problemOf({ type: 'image/png', size: MAX_BYTES + 1 })).toBe('size');
  });
});

describe('formatMegabytes', () => {
  it('writes the size in the reader’s own digits', () => {
    expect(formatMegabytes(2.5 * 1024 * 1024, 'fr')).toBe('2,5');
  });
});
