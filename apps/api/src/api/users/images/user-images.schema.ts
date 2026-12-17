import { z } from 'zod';

import { USER_IMAGE_FILE_NAME_PATTERN } from './user-images.constants.js';

export const userImageParamsSchema = z.object({
  userId: z.uuid(),
  fileName: z.string().regex(USER_IMAGE_FILE_NAME_PATTERN),
});
