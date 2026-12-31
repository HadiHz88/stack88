import { describe, expect, it } from 'vitest';

import { ApiError } from '@project-manager/contracts/client';
import type { ErrorCode } from '@project-manager/schemas';

import { apiErrorMessage, isMissingError } from './error.utils';

const FALLBACK = 'Une erreur est survenue.';

describe('apiErrorMessage', () => {
  it('shows the message the API wrote', () => {
    const error = ApiError.fromResponse(409, 'Conflict', {
      statusCode: 409,
      error: 'Conflict',
      message: 'Ce nom est déjà pris.',
    });

    expect(apiErrorMessage(error, FALLBACK)).toBe('Ce nom est déjà pris.');
  });

  it('shows the fallback when the API could not be reached', () => {
    const error = new ApiError({
      status: 0,
      error: 'NetworkError',
      message: 'The API could not be reached.',
    });

    expect(apiErrorMessage(error, FALLBACK)).toBe(FALLBACK);
  });

  it('shows the fallback when the answer was not an error the API wrote', () => {
    const error = ApiError.fromResponse(502, 'Bad Gateway', '<html>Bad Gateway</html>');

    expect(apiErrorMessage(error, FALLBACK)).toBe(FALLBACK);
  });

  it('shows the fallback for anything that is not an ApiError', () => {
    expect(apiErrorMessage(new TypeError('boom'), FALLBACK)).toBe(FALLBACK);
  });
});

describe('isMissingError', () => {
  it('is true for an unknown id and a malformed one, and for nothing else', () => {
    const answered = (errorCode: ErrorCode) =>
      new ApiError({ status: 400, error: 'Error', message: 'No.', errorCode });

    expect(isMissingError(answered('NOT_FOUND'))).toBe(true);
    expect(isMissingError(answered('VALIDATION_FAILED'))).toBe(true);
    expect(isMissingError(answered('UNAUTHORIZED'))).toBe(false);
    expect(isMissingError(new TypeError('boom'))).toBe(false);
  });
});
