import type { z } from 'zod';

import type {
  changeEmailSchema,
  codeSentSchema,
  deleteAccountSchema,
  identityProofSchema,
  identityRequirementSchema,
  requestEmailChangeSchema,
} from './identity.schema.js';

export type IdentityRequirement = z.infer<typeof identityRequirementSchema>;

export type IdentityProof = z.infer<typeof identityProofSchema>;

export type CodeSent = z.infer<typeof codeSentSchema>;

export type RequestEmailChange = z.infer<typeof requestEmailChangeSchema>;

export type ChangeEmail = z.infer<typeof changeEmailSchema>;

export type DeleteAccount = z.infer<typeof deleteAccountSchema>;
