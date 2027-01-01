import { Body, Controller, Post } from '@nestjs/common';
import { beforeAll, describe, expect, it } from 'vitest';
import { z } from 'zod';

import { SUPPORTED_LOCALES } from '@stack88/i18n';
import enErrors from '@stack88/i18n/locales/en/errors.json' with { type: 'json' };
import { ERROR_CODES } from '@stack88/schemas';

import { createInMemoryTestApp } from '../../test/test-app.factory.js';
import type { TestApp } from '../../test/test-app.types.js';
import { WEB_JSON_HEADERS } from '../../test/test.constants.js';
import { AllowAnonymous } from '../auth/auth.decorators.js';
import { APP_CATALOGS } from '../i18n/i18n.constants.js';

const postSchema = z.object({ title: z.string().min(3), email: z.email() });

// A route of the test's own, so these cases depend on no domain's schema or sign-in.
@Controller('validation-probe')
class ValidationProbeController {
  @Post()
  @AllowAnonymous()
  create(@Body({ schema: postSchema }) body: z.infer<typeof postSchema>) {
    return body;
  }
}

const localized = SUPPORTED_LOCALES.map((locale) => [locale, APP_CATALOGS[locale].errors] as const);

describe('Localized error envelopes (e2e)', () => {
  let api: TestApp;

  beforeAll(async () => {
    api = await createInMemoryTestApp({ controllers: [ValidationProbeController] });
    return api.close;
  });

  const postInvalid = (
    headers: Record<string, string>,
    payload = '{"title":"Hi","email":"nope"}',
  ) =>
    api.adapter.inject({
      method: 'POST',
      url: '/v1/validation-probe',
      headers: { ...WEB_JSON_HEADERS, ...headers },
      payload,
    });

  it.each(localized)('translates a 404 into %s', async (locale, catalog) => {
    const response = await api.adapter.inject({
      method: 'GET',
      url: '/v1/does-not-exist',
      headers: { 'accept-language': locale },
    });

    expect(response.statusCode).toBe(404);
    expect(response.headers['content-language']).toBe(locale);
    expect(response.json()).toEqual({
      statusCode: 404,
      error: 'Not Found',
      errorCode: ERROR_CODES.NOT_FOUND,
      message: catalog.codes.NOT_FOUND,
    });
  });

  it.each(localized)('translates a 401 into %s', async (locale, catalog) => {
    const response = await api.adapter.inject({
      method: 'GET',
      url: '/v1/users/me',
      headers: { 'accept-language': locale },
    });

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({
      errorCode: ERROR_CODES.UNAUTHORIZED,
      message: catalog.codes.UNAUTHORIZED,
    });
  });

  it.each(localized)('translates a validation failure into %s', async (locale, catalog) => {
    const response = await postInvalid({ 'accept-language': locale });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({
      statusCode: 400,
      error: 'Bad Request',
      errorCode: ERROR_CODES.VALIDATION_FAILED,
      message: catalog.codes.VALIDATION_FAILED,
      ctx: {
        validationErrors: [
          { field: 'title', message: expect.stringContaining('3') as string },
          { field: 'email', message: catalog.validation.invalid_format.email },
        ],
      },
    });
  });

  it.each(localized)(
    'translates a body the JSON parser rejects into %s',
    async (locale, catalog) => {
      const response = await postInvalid({ 'accept-language': locale }, '{"title":');

      expect(response.statusCode).toBe(400);
      expect(response.json()).toMatchObject({
        errorCode: ERROR_CODES.BAD_REQUEST,
        message: catalog.codes.BAD_REQUEST,
      });
    },
  );

  it.each([
    ['an unsupported', { 'accept-language': 'de-DE,de;q=0.9' }],
    ['a missing', {}],
  ])('falls back to English for %s language', async (_, headers) => {
    const response = await postInvalid(headers);

    expect(response.json()).toMatchObject({
      errorCode: ERROR_CODES.VALIDATION_FAILED,
      message: enErrors.codes.VALIDATION_FAILED,
      ctx: {
        validationErrors: [
          { field: 'title', message: 'Use at least 3 characters.' },
          { field: 'email', message: enErrors.validation.invalid_format.email },
        ],
      },
    });
  });
});
