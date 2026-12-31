import { z } from 'zod';

import { USER_NAME_MAX_LENGTH, USER_NAME_MIN_LENGTH } from './user.constants.js';

export const userSchema = z.object({
  id: z.uuid(),
  email: z.email(),
  name: z.string().min(USER_NAME_MIN_LENGTH).max(USER_NAME_MAX_LENGTH),
  image: z.url().nullish(),
  role: z.string().nullish(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(USER_NAME_MIN_LENGTH).max(USER_NAME_MAX_LENGTH),
});
