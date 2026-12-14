import type { z } from 'zod';

import type { adminUsersSearchSchema } from '$/features/auth/model/admin-users.schema';

export type AdminUsersSearch = z.infer<typeof adminUsersSearchSchema>;
