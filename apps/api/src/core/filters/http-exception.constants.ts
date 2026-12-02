import { HttpStatus } from '@nestjs/common';

import { ERROR_CODES, type ErrorCode } from '@monostack-kit/schemas';

export const STATUS_ERROR_CODES: Partial<Record<number, ErrorCode>> = {
  [HttpStatus.UNAUTHORIZED]: ERROR_CODES.UNAUTHORIZED,
  [HttpStatus.FORBIDDEN]: ERROR_CODES.FORBIDDEN,
  [HttpStatus.NOT_FOUND]: ERROR_CODES.NOT_FOUND,
};

export const DEFAULT_ERROR_LABEL = 'Error';
export const INTERNAL_SERVER_ERROR_MESSAGE = 'Internal server error';
