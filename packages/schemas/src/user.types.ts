import type { z } from 'zod';

import type { userSchema } from './user.schema.js';

export type User = z.infer<typeof userSchema>;
