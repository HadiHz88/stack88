import { describe, expect, it } from 'vitest';

import { apiErrorSchema } from './error.schema.js';

const minimal = { statusCode: 401, error: 'Unauthorized', message: 'Unauthorized' };

describe('apiErrorSchema', () => {
  it('accepts an error without context', () => {
    expect(apiErrorSchema.parse(minimal)).toEqual(minimal);
  });

  it('types the validation errors a failed payload carries', () => {
    const parsed = apiErrorSchema.parse({
      ...minimal,
      statusCode: 400,
      ctx: { validationErrors: [{ field: 'tags.0', message: 'Expected string' }] },
    });

    expect(parsed.ctx?.validationErrors).toEqual([{ field: 'tags.0', message: 'Expected string' }]);
  });

  it('keeps context keys it does not know about', () => {
    const parsed = apiErrorSchema.parse({ ...minimal, ctx: { field: 'email' } });

    expect(parsed.ctx).toEqual({ field: 'email' });
  });

  it('accepts an optional machine-readable errorCode', () => {
    const parsed = apiErrorSchema.parse({ ...minimal, errorCode: 'SESSION_EXPIRED' });

    expect(parsed.errorCode).toBe('SESSION_EXPIRED');
  });

  it('rejects a body missing the envelope fields', () => {
    expect(apiErrorSchema.safeParse({ statusCode: 500 }).success).toBe(false);
  });

  it('rejects malformed validation errors rather than passing them through', () => {
    const result = apiErrorSchema.safeParse({ ...minimal, ctx: { validationErrors: ['nope'] } });

    expect(result.success).toBe(false);
  });
});
