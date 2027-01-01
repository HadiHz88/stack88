import type { z } from 'zod';

import type { updateProfileSchema, userSchema } from './user.schema.js';

export type User = z.infer<typeof userSchema>;

export type UpdateProfile = z.infer<typeof updateProfileSchema>;
