import { z } from 'zod';

import { USER_NAME_MAX_LENGTH } from '@project-manager/schemas';

import {
  PROFILE_NAME_MIN_LENGTH,
  PROFILE_VALIDATION_KEYS,
} from '$/features/users/model/users.constants';

export const profileFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(PROFILE_NAME_MIN_LENGTH, { error: PROFILE_VALIDATION_KEYS.NAME_MIN })
    .max(USER_NAME_MAX_LENGTH, { error: PROFILE_VALIDATION_KEYS.NAME_MAX }),
});
