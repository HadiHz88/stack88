import type { UserRecord } from '../../../database/database.types.js';

export type AdminPatch = Partial<Pick<UserRecord, 'role' | 'banned' | 'banReason' | 'banExpires'>>;
