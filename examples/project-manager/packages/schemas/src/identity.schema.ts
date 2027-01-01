import { z } from 'zod';

import {
  EMAILED_CODE_PATTERN,
  IDENTITY_FACTORS,
  IDENTITY_PASSWORD_MAX_LENGTH,
  IDENTITY_TWO_FACTOR_CODE_MAX_LENGTH,
} from './identity.constants.js';

const emailedCodeSchema = z.string().trim().regex(EMAILED_CODE_PATTERN);

// What this account has to give before a sensitive change.
export const identityRequirementSchema = z.object({
  factor: z.enum(IDENTITY_FACTORS),
  twoFactor: z.boolean(),
});

// Every field is optional here because only the API knows which ones the account needs.
export const identityProofSchema = z.object({
  password: z.string().min(1).max(IDENTITY_PASSWORD_MAX_LENGTH).optional(),
  code: emailedCodeSchema.optional(),
  twoFactorCode: z.string().trim().min(1).max(IDENTITY_TWO_FACTOR_CODE_MAX_LENGTH).optional(),
});

export const codeSentSchema = z.object({
  expiresInMinutes: z.number().int().positive(),
});

const newEmailSchema = z.email().toLowerCase();

export const requestEmailChangeSchema = z.object({
  newEmail: newEmailSchema,
  proof: identityProofSchema,
});

export const changeEmailSchema = z.object({
  newEmail: newEmailSchema,
  code: emailedCodeSchema,
});

export const deleteAccountSchema = z.object({
  proof: identityProofSchema,
});
