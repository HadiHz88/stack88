import { z } from 'zod';

import { USER_ROLES } from '@stack88/schemas';
import { tableSearchSchema } from '@stack88/table';

export const adminUsersSearchSchema = tableSearchSchema.extend({
  role: z.enum(USER_ROLES).optional().catch(undefined),
});
