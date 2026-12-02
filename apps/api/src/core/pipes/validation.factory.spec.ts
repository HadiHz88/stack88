import { BadRequestException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { createValidationPipe } from './validation.factory.js';

const schema = z.object({
  title: z.string().min(1),
  tags: z.array(z.string()).default([]),
});

const pipe = createValidationPipe();

describe('the global validation pipe', () => {
  it('returns the parsed value, defaults applied', async () => {
    await expect(pipe.transform({ title: 'Hello' }, { type: 'body', schema })).resolves.toEqual({
      title: 'Hello',
      tags: [],
    });
  });

  it('leaves a parameter carrying no schema untouched', async () => {
    const value = { anything: true };

    await expect(pipe.transform(value, { type: 'body' })).resolves.toEqual(value);
  });

  it('skips custom decorators, so @Session() is never validated', async () => {
    const value = { notASession: true };

    await expect(pipe.transform(value, { type: 'custom', schema })).resolves.toEqual(value);
  });

  it('lets no prototype-polluting key through, and leaves Object.prototype alone', async () => {
    const parsed: unknown = await pipe.transform(
      JSON.parse('{"title":"Hello","constructor":{"x":1},"__proto__":{"polluted":true}}'),
      { type: 'body', schema },
    );

    expect(parsed).toEqual({ title: 'Hello', tags: [] });
    expect('polluted' in {}).toBe(false);
  });

  it('throws a BadRequestException in the filter error shape', async () => {
    await expect(
      pipe.transform({ title: '', tags: [1] }, { type: 'body', schema }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('reports one validation error per issue, addressed by dotted field path', async () => {
    let caught: unknown;
    try {
      await pipe.transform({ title: '', tags: [1] }, { type: 'body', schema });
    } catch (thrown: unknown) {
      caught = thrown;
    }

    expect(caught).toBeInstanceOf(BadRequestException);
    expect((caught as BadRequestException).getResponse()).toMatchObject({
      statusCode: 400,
      error: 'Bad Request',
      errorCode: 'VALIDATION_FAILED',
      message: 'Invalid payload',
      ctx: {
        validationErrors: [
          { field: 'title', message: expect.stringContaining('>=1 characters') as string },
          { field: 'tags.0', message: expect.stringContaining('expected string') as string },
        ],
      },
    });
  });
});
