import type { PROFILE_VALIDATION_KEYS } from '$/features/users/model/users.constants';

export type UserImageFileProblem = 'type' | 'size';

export type ProfileFormUser = {
  name: string;
  email: string;
};

export type ProfileValidationKey =
  (typeof PROFILE_VALIDATION_KEYS)[keyof typeof PROFILE_VALIDATION_KEYS];
