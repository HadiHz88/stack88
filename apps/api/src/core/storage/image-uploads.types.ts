import type { z } from 'zod';

import type { imageLocationSchema } from './image-uploads.schema.js';

export type ImageLocation = z.infer<typeof imageLocationSchema>;

export type StoredImage = ImageLocation & { key: string };

export type UnusedImagesOptions = {
  folder: string;
  uploadedBefore: Date;
  // The keys something still points at, out of one page of stored images.
  findUsedKeys: (images: readonly StoredImage[]) => Promise<Iterable<string>>;
};
