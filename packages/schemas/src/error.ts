import { z } from 'zod';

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
