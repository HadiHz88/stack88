import { z } from 'zod';

import { USER_ROLES } from '@project-manager/schemas';
import { tableSearchSchema } from '@project-manager/table';

export const adminUsersSearchSchema = tableSearchSchema.extend({
  role: z.enum(USER_ROLES).optional().catch(undefined),
});
