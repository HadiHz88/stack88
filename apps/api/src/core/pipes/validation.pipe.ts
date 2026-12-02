import { BadRequestException, StandardSchemaValidationPipe } from '@nestjs/common';

import { ERROR_CODES, type ValidationError } from '@monostack-kit/schemas';

export function createValidationPipe(): StandardSchemaValidationPipe {
  return new StandardSchemaValidationPipe({
    exceptionFactory: (issues) => {
      const validationErrors: ValidationError[] = issues.map((issue) => ({
        // Zod only emits bare keys; Standard Schema also allows `{ key }`.
        field: (issue.path ?? [])
          .map((segment) => (typeof segment === 'object' ? segment.key : segment))
          .join('.'),
        message: issue.message,
      }));

      return new BadRequestException({
        statusCode: 400,
        error: 'Bad Request',
        errorCode: ERROR_CODES.VALIDATION_FAILED,
        message: 'Invalid payload',
        ctx: { validationErrors },
      });
    },
  });
}
