import { imageLocationSchema } from './image-uploads.schema.js';
import type { ImageLocation } from './image-uploads.types.js';

export function imageKey(folder: string, { ownerId, fileName }: ImageLocation): string {
  return `${folder}/${ownerId}/${fileName}`;
}

// Null for a key this API did not pick.
export function parseImageKey(folder: string, key: string): ImageLocation | null {
  const [prefix, ownerId, fileName, ...rest] = key.split('/');
  const location = imageLocationSchema.safeParse({ ownerId, fileName });

  return prefix === folder && rest.length === 0 && location.success ? location.data : null;
}
