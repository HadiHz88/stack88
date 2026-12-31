import { describe, expect, it } from 'vitest';

import { ApiError } from '@project-manager/contracts/client';

import { apiErrorMessage } from './error.utils';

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
