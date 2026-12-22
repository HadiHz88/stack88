import { ConflictException } from '@nestjs/common';

import { ERROR_CODES } from '@stack88/schemas';

import {
  CATEGORY_NAME_CONSTRAINT,
  CATEGORY_SLUG_CONSTRAINT,
} from '../../database/constraints.constants.js';
import { violatedConstraint } from '../../database/constraints.utils.js';

export function toCategoryWriteError(error: unknown): unknown {
  const constraint = violatedConstraint(error);

  return constraint === CATEGORY_NAME_CONSTRAINT || constraint === CATEGORY_SLUG_CONSTRAINT
    ? new ConflictException(undefined, { errorCode: ERROR_CODES.NAME_TAKEN, cause: error })
    : error;
}
