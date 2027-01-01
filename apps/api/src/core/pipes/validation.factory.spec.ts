import { BadRequestException } from '@nestjs/common';
import { I18nContext, I18nModule } from '@nestjs/i18n';
import { Test } from '@nestjs/testing';
import { beforeAll, describe, expect, it } from 'vitest';
import { z } from 'zod';

import { SUPPORTED_LOCALES } from '@stack88/i18n';

import { APP_CATALOGS } from '../i18n/i18n.constants.js';
import { createI18nOptions } from '../i18n/i18n.options.js';
import { createValidationPipe } from './validation.factory.js';

const schema = z.object({
  title: z.string().min(1),
  tags: z.array(z.string()).default([]),
  email: z.email().optional(),
});

const pipe = createValidationPipe();

describe('the global validation pipe', () => {
  let context: I18nContext;

  async function rejectionIn(locale: string, value: unknown, against: z.ZodType = schema) {
    try {
      await context.run(locale, () => pipe.transform(value, { type: 'body', schema: against }));
    } catch (thrown: unknown) {
      return thrown;
    }

    throw new Error('Expected the pipe to reject.');
  }

  async function messagesIn(locale: string, value: unknown, against: z.ZodType = schema) {
    const rejection = (await rejectionIn(locale, value, against)) as BadRequestException;
    const body = rejection.getResponse() as {
      ctx: { validationErrors: { field: string; message: string }[] };
    };

    return body.ctx.validationErrors;
  }

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [I18nModule.forRootAsync({ useFactory: () => createI18nOptions(false) })],
    }).compile();
    await moduleRef.init();

    context = moduleRef.get(I18nContext);
  });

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

  it('throws a BadRequestException carrying the VALIDATION_FAILED code for the filter', async () => {
    const rejection = await rejectionIn('en', { title: '' });

    expect(rejection).toBeInstanceOf(BadRequestException);
    expect((rejection as BadRequestException).errorCode).toBe('VALIDATION_FAILED');
  });

  it.each(SUPPORTED_LOCALES)(
    'reports one %s message per issue, addressed by dotted field path',
    async (locale) => {
      const { validation } = APP_CATALOGS[locale].errors;

      await expect(messagesIn(locale, { title: '', tags: [1], email: 'nope' })).resolves.toEqual([
        { field: 'title', message: validation.too_small.string_one.replace('{count}', '1') },
        { field: 'tags.0', message: validation.invalid_type },
        { field: 'email', message: validation.invalid_format.email },
      ]);
    },
  );

  it.each([
    [1, 'استخدم حرفًا واحدًا على الأقل.'],
    [2, 'استخدم حرفَين على الأقل.'],
    [3, 'استخدم 3 أحرف على الأقل.'],
    [11, 'استخدم 11 حرفًا على الأقل.'],
    [100, 'استخدم 100 حرف على الأقل.'],
  ])('picks the Arabic plural form for a minimum of %i', async (minimum, message) => {
    await expect(
      messagesIn('ar', { name: '' }, z.object({ name: z.string().min(minimum) })),
    ).resolves.toEqual([{ field: 'name', message }]);
  });

  it.each(SUPPORTED_LOCALES)(
    'uses the shared %s fallback for an issue whose code has no message of its own',
    async (locale) => {
      await expect(
        messagesIn(locale, { age: -1 }, z.object({ age: z.number().positive() })),
      ).resolves.toEqual([
        { field: 'age', message: APP_CATALOGS[locale].errors.validation.invalid },
      ]);
    },
  );

  it.each(SUPPORTED_LOCALES)(
    'translates an issue about the whole input into %s too',
    async (locale) => {
      await expect(messagesIn(locale, 'not an object')).resolves.toEqual([
        { field: '', message: APP_CATALOGS[locale].errors.validation.invalid },
      ]);
    },
  );
});
