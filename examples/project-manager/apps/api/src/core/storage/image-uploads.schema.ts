import { z } from 'zod';

import { IMAGE_FILE_NAME_PATTERN } from './image-uploads.constants.js';

export const imageFileNameSchema = z.string().regex(IMAGE_FILE_NAME_PATTERN);

export const imageLocationSchema = z.object({
  ownerId: z.uuid(),
  fileName: imageFileNameSchema,
});
