import { QueryClient, queryOptions } from '@tanstack/react-query';
import { isNotFound } from '@tanstack/react-router';
import { describe, expect, it } from 'vitest';

import { ApiError } from '@stack88/contracts/client';
import type { ErrorCode } from '@stack88/schemas';

import { queryOrNotFound } from './query-client.utils';

function load(queryFn: () => Promise<string>): Promise<unknown> {
  const options = queryOptions({ queryKey: ['record'], queryFn, retry: false });

  return queryOrNotFound(new QueryClient(), options).catch((error: unknown) => error);
}

function refusal(status: number, errorCode: ErrorCode): ApiError {
  return new ApiError({ status, error: 'Error', message: 'No.', errorCode });
}

describe('queryOrNotFound', () => {
  it('returns the record', async () => {
    await expect(load(() => Promise.resolve('Ada'))).resolves.toBe('Ada');
  });

  it('shows the not-found page for an unknown id and for a malformed one', async () => {
    const unknown = await load(() => Promise.reject(refusal(404, 'NOT_FOUND')));
    const malformed = await load(() => Promise.reject(refusal(400, 'VALIDATION_FAILED')));

    expect(isNotFound(unknown)).toBe(true);
    expect(isNotFound(malformed)).toBe(true);
  });

  it('leaves any other failure to the error page', async () => {
    const failure = refusal(500, 'INTERNAL_ERROR');

    await expect(load(() => Promise.reject(failure))).resolves.toBe(failure);
  });
});
