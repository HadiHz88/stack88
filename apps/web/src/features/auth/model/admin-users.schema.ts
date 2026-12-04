import { z } from 'zod';

import { tableSearchSchema } from '@monostack-kit/table';

import { ADMIN_ROLE, DEFAULT_USER_ROLE } from '$/features/auth/model/auth.constants';

export const adminUsersSearchSchema = tableSearchSchema.extend({
  role: z.enum([ADMIN_ROLE, DEFAULT_USER_ROLE]).optional().catch(undefined),
});
