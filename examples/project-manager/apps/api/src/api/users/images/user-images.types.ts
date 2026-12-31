import type { z } from 'zod';

import type { userImageParamsSchema } from './user-images.schema.js';

export type UserImageParams = z.infer<typeof userImageParamsSchema>;
