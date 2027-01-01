import { z } from 'zod';

import { EMAILED_CODE_PATTERN } from '@project-manager/schemas';

import { IDENTITY_VALIDATION_KEYS } from '$/features/users/model/identity.constants';

export const newEmailFieldSchema = z.email({ error: IDENTITY_VALIDATION_KEYS.EMAIL }).toLowerCase();

export const passwordFieldSchema = z.string().min(1, { error: IDENTITY_VALIDATION_KEYS.PASSWORD });

export const emailedCodeFieldSchema = z
  .string()
  .trim()
  .regex(EMAILED_CODE_PATTERN, { error: IDENTITY_VALIDATION_KEYS.CODE });

// Backup codes are not six digits, so this only asks for something.
export const twoFactorCodeFieldSchema = z
  .string()
  .trim()
  .min(1, { error: IDENTITY_VALIDATION_KEYS.TWO_FACTOR_CODE });

export const emailedCodeFormSchema = z.object({ code: emailedCodeFieldSchema });
