import { z } from 'zod';

import { imageFileNameSchema } from '../../../core/storage/image-uploads.schema.js';

export const postCoverParamsSchema = z.object({
  uploaderId: z.uuid(),
  fileName: imageFileNameSchema,
});
