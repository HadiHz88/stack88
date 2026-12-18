import type { UpdateProfile } from '@stack88/schemas';

export type UserRecordPatch = Partial<UpdateProfile> & { image?: string | null };
