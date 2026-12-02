import { BadRequestException, HttpStatus, StandardSchemaValidationPipe } from '@nestjs/common';

import { ERROR_CODES, type ValidationError } from '@monostack-kit/schemas';

import {
  VALIDATION_BAD_REQUEST_LABEL,
  VALIDATION_INVALID_PAYLOAD_MESSAGE,
} from './validation.constants.js';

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
        statusCode: HttpStatus.BAD_REQUEST,
        error: VALIDATION_BAD_REQUEST_LABEL,
        errorCode: ERROR_CODES.VALIDATION_FAILED,
        message: VALIDATION_INVALID_PAYLOAD_MESSAGE,
        ctx: { validationErrors },
      });
    },
  });
}
