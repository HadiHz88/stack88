import type { z } from 'zod';

import type { UpdateProfile } from '@stack88/schemas';

import type { UserRecord } from '../../database/database.types.js';
import type { userImageParamsSchema } from './users.schema.js';

export type UserImageParams = z.infer<typeof userImageParamsSchema>;

export type UserRecordPatch = Partial<UpdateProfile> & { image?: string | null };

export type AdminPatch = Partial<Pick<UserRecord, 'role' | 'banned' | 'banReason' | 'banExpires'>>;
