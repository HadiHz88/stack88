import { z } from 'zod';

import type { IdentityRequirement } from '@project-manager/schemas';

import {
  emailedCodeFieldSchema,
  newEmailFieldSchema,
  passwordFieldSchema,
  twoFactorCodeFieldSchema,
} from '$/features/users/model/identity.schema';

export function createIdentityFormSchema({ factor, twoFactor }: IdentityRequirement) {
  return z.object({
    password: factor === 'password' ? passwordFieldSchema : z.string(),
    code: factor === 'email-code' ? emailedCodeFieldSchema : z.string(),
    twoFactorCode: twoFactor ? twoFactorCodeFieldSchema : z.string(),
  });
}

export function createEmailChangeFormSchema(requirement: IdentityRequirement) {
  return createIdentityFormSchema(requirement).extend({ newEmail: newEmailFieldSchema });
}
