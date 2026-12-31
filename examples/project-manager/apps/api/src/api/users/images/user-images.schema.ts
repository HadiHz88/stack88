import { z } from 'zod';

import { imageFileNameSchema } from '../../../core/storage/image-uploads.schema.js';

export const userImageParamsSchema = z.object({
  userId: z.uuid(),
  fileName: imageFileNameSchema,
});
