import type { z } from 'zod';

import type { ERROR_CODES } from './error.constants.js';
import type { apiErrorSchema, validationErrorSchema } from './error.schema.js';

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

export type ValidationError = z.infer<typeof validationErrorSchema>;

export type ApiErrorBody = z.infer<typeof apiErrorSchema>;
