import { z } from 'zod';

import { USER_NAME_MAX_LENGTH } from '@stack88/schemas';

import { PROFILE_NAME_MIN_LENGTH } from '$/features/users/model/users.constants';

export const profileFormSchema = z.object({
  name: z.string().trim().min(PROFILE_NAME_MIN_LENGTH).max(USER_NAME_MAX_LENGTH),
});
