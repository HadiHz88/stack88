import { imageContentTypeSchema, type ImageUploadRequest } from '@project-manager/schemas';

import { BYTES_PER_MEGABYTE } from './image-file.constants';
import { ImageFileError } from './image-file.error';

// The same checks the API makes, so a wrong file fails before anything is sent.
export function toImageUploadRequest(
  file: Pick<File, 'type' | 'size'>,
  maxBytes: number,
): ImageUploadRequest {
  const contentType = imageContentTypeSchema.safeParse(file.type);

  if (!contentType.success) {
    throw new ImageFileError('type');
  }

  if (file.size === 0 || file.size > maxBytes) {
    throw new ImageFileError('size');
  }

  return { contentType: contentType.data, contentLength: file.size };
}

export function formatMegabytes(bytes: number, locale: string): string {
  return new Intl.NumberFormat(locale).format(bytes / BYTES_PER_MEGABYTE);
}
