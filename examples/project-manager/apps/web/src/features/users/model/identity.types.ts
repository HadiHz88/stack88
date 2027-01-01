import type { IdentityRequirement } from '@project-manager/schemas';

import type { IDENTITY_VALIDATION_KEYS } from '$/features/users/model/identity.constants';

export type IdentityFormValues = {
  password: string;
  code: string;
  twoFactorCode: string;
};

export type EmailChangeFormValues = IdentityFormValues & {
  newEmail: string;
};

export type IdentityFormField = keyof EmailChangeFormValues;

export type IdentityFormProps = {
  requirement: IdentityRequirement;
};

export type IdentityValidationKey =
  (typeof IDENTITY_VALIDATION_KEYS)[keyof typeof IDENTITY_VALIDATION_KEYS];
