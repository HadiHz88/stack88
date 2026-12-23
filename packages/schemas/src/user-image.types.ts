import type { z } from 'zod';

import type { userImageUpdateSchema } from './user-image.schema.js';

export type UserImageUpdate = z.infer<typeof userImageUpdateSchema>;
