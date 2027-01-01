import type { UpdateProfile } from '@project-manager/schemas';

import type { UserRecord } from '../../database/database.types.js';

export type UserRecordPatch = Partial<
  UpdateProfile & Pick<UserRecord, 'image' | 'email' | 'emailVerified'>
>;
