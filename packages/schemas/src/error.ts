import { z } from 'zod';

export const ERROR_CODES = {
  INVALID_ORIGIN: 'INVALID_ORIGIN',
  VALIDATION_FAILED: 'VALIDATION_FAILED',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

export const validationErrorSchema = z.object({
  field: z.string(),
  message: z.string(),
});

export type ValidationError = z.infer<typeof validationErrorSchema>;

export const apiErrorSchema = z.object({
  statusCode: z.int().positive(),
  error: z.string(),
  errorCode: z.string().optional(),
  message: z.string(),
  ctx: z.looseObject({ validationErrors: z.array(validationErrorSchema).optional() }).optional(),
});

export type ApiErrorBody = z.infer<typeof apiErrorSchema>;
