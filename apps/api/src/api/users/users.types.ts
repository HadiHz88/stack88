import type { z } from 'zod';

import type { userImageParamsSchema } from './users.schema.js';

export type UserImageParams = z.infer<typeof userImageParamsSchema>;
