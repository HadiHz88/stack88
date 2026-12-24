import type { UpdateProfile } from '@stack88/schemas';

import type { UserRecord } from '../../database/database.types.js';

export type UserRecordPatch = Partial<
  UpdateProfile & Pick<UserRecord, 'image' | 'email' | 'emailVerified'>
>;
