import {
  BadRequestException,
  HttpException,
  InternalServerErrorException,
  NotFoundException,
  type ArgumentsHost,
} from '@nestjs/common';
import { I18nContext, I18nModule } from '@nestjs/i18n';
import { Test } from '@nestjs/testing';
import { ThrottlerException } from '@nestjs/throttler';
import { beforeAll, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';

import { SUPPORTED_LOCALES } from '@stack88/i18n';
import enErrors from '@stack88/i18n/locales/en/errors.json' with { type: 'json' };

import { APP_CATALOGS } from '../i18n/i18n.constants.js';
import { createI18nOptions } from '../i18n/i18n.options.js';
import { HttpExceptionFilter } from './http-exception.filter.js';

function createHost() {
  const json = vi.fn<(payload: unknown) => void>();
  const status = vi.fn<(code: number) => { json: typeof json }>(() => ({ json }));
  const host = {
    switchToHttp: () => ({
      getRequest: () => ({ headers: { 'x-request-id': 'request-1' } }),
      getResponse: () => ({ status }),
    }),
  } as unknown as ArgumentsHost;

  return { host, status, json };
}

describe('HttpExceptionFilter', () => {
  let context: I18nContext;
  let filter: HttpExceptionFilter;
  let warn: MockInstance;
  let logError: MockInstance;

  function catchIn(locale: string, exception: unknown) {
    const { host, status, json } = createHost();
    context.run(locale, () => filter.catch(exception, host));
    return { status, json };
  }

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [I18nModule.forRootAsync({ useFactory: () => createI18nOptions(false) })],
      providers: [HttpExceptionFilter],
    }).compile();
    await moduleRef.init();

    context = moduleRef.get(I18nContext);
    filter = moduleRef.get(HttpExceptionFilter);
  });

  beforeEach(() => {
    logError = vi.spyOn(filter['logger'], 'error').mockImplementation(() => undefined);
    warn = vi.spyOn(filter['logger'], 'warn').mockImplementation(() => undefined);
  });

  it.each(SUPPORTED_LOCALES)('translates a 404 into %s and keeps its errorCode', (locale) => {
    const { status, json } = catchIn(locale, new NotFoundException('No such post'));

    expect(status).toHaveBeenCalledWith(404);
    expect(json).toHaveBeenCalledWith({
      statusCode: 404,
      error: 'Not Found',
      errorCode: 'NOT_FOUND',
      message: APP_CATALOGS[locale].errors.codes.NOT_FOUND,
    });
  });

  it.each(SUPPORTED_LOCALES)('translates the throttler 429 into %s', (locale) => {
    const { json } = catchIn(locale, new ThrottlerException());

    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 429,
        errorCode: 'TOO_MANY_REQUESTS',
        message: APP_CATALOGS[locale].errors.codes.TOO_MANY_REQUESTS,
      }),
    );
  });

  it('falls back to the default locale outside a request', () => {
    const { host, json } = createHost();

    filter.catch(new NotFoundException(), host);

    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({ message: enErrors.codes.NOT_FOUND }),
    );
  });

  it.each(SUPPORTED_LOCALES)(
    'translates a known errorCode from HttpExceptionOptions into %s',
    (locale) => {
      const { json } = catchIn(
        locale,
        new BadRequestException('Invalid payload', { errorCode: 'VALIDATION_FAILED' }),
      );

      expect(json).toHaveBeenCalledWith({
        statusCode: 400,
        error: 'Bad Request',
        errorCode: 'VALIDATION_FAILED',
        message: APP_CATALOGS[locale].errors.codes.VALIDATION_FAILED,
      });
    },
  );

  it.each(SUPPORTED_LOCALES)(
    'forwards an errorCode outside the dictionary unchanged with the generic message in %s',
    (locale) => {
      const { json } = catchIn(
        locale,
        new BadRequestException('Internal wording', { errorCode: 'NOT_IN_THE_DICTIONARY' }),
      );

      expect(json).toHaveBeenCalledWith({
        statusCode: 400,
        error: 'Bad Request',
        errorCode: 'NOT_IN_THE_DICTIONARY',
        message: APP_CATALOGS[locale].errors.codes.BAD_REQUEST,
      });
    },
  );

  it.each(SUPPORTED_LOCALES)(
    'translates a thrower i18nKey with its args into %s and strips both from the envelope',
    (locale) => {
      const { json } = catchIn(
        locale,
        new BadRequestException({
          i18nKey: 'errors.validation.not_multiple_of',
          args: { divisor: 5 },
        }),
      );

      expect(json).toHaveBeenCalledWith({
        statusCode: 400,
        error: 'Bad Request',
        errorCode: 'BAD_REQUEST',
        message: APP_CATALOGS[locale].errors.validation.not_multiple_of.replace('{divisor}', '5'),
      });
    },
  );

  it.each(SUPPORTED_LOCALES)(
    'falls back to the errorCode message in %s when a thrower i18nKey does not exist',
    (locale) => {
      const { json } = catchIn(locale, new NotFoundException({ i18nKey: 'errors.codes.NOPE' }));

      expect(json).toHaveBeenCalledWith(
        expect.objectContaining({
          errorCode: 'NOT_FOUND',
          message: APP_CATALOGS[locale].errors.codes.NOT_FOUND,
        }),
      );
      expect(warn).toHaveBeenCalledWith('Unknown error message key "errors.codes.NOPE"');
    },
  );

  it('passes a ctx payload through untouched', () => {
    const validationErrors = [{ field: 'title', message: 'Required' }];

    const { json } = catchIn('en', new BadRequestException({ ctx: { validationErrors } }));

    expect(json).toHaveBeenCalledWith({
      statusCode: 400,
      error: 'Bad Request',
      errorCode: 'BAD_REQUEST',
      message: enErrors.codes.BAD_REQUEST,
      ctx: { validationErrors },
    });
  });

  it.each(SUPPORTED_LOCALES)(
    'gives a status without a code the generic copy of its class in %s and no errorCode',
    (locale) => {
      const { json } = catchIn(locale, new HttpException({}, 409));

      expect(json).toHaveBeenCalledWith({
        statusCode: 409,
        error: 'Conflict',
        message: APP_CATALOGS[locale].errors.codes.BAD_REQUEST,
      });
    },
  );

  it('preserves a Terminus 503 health check report untouched', () => {
    const report = {
      status: 'error',
      info: {},
      error: { database: { status: 'down', message: 'unreachable' } },
      details: { database: { status: 'down', message: 'unreachable' } },
    };

    const { status, json } = catchIn('en', new HttpException(report, 503));

    expect(status).toHaveBeenCalledWith(503);
    expect(json).toHaveBeenCalledWith(report);
  });

  it.each(SUPPORTED_LOCALES)('hides an unexpected error behind a 500 in %s', (locale) => {
    const { status, json } = catchIn(
      locale,
      new Error('connection terminated: password authentication failed'),
    );

    expect(status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith({
      statusCode: 500,
      error: 'Internal Server Error',
      errorCode: 'INTERNAL_ERROR',
      message: APP_CATALOGS[locale].errors.codes.INTERNAL_ERROR,
    });
  });

  it('logs an unexpected error with its stack and the id of the request', () => {
    const error = new Error('connection terminated');

    catchIn('en', error);

    expect(logError).toHaveBeenCalledWith(
      'connection terminated',
      { requestId: 'request-1' },
      error.stack,
    );
  });

  it.each(SUPPORTED_LOCALES)(
    'translates an explicit 500 HttpException into %s the same way',
    (locale) => {
      const { json } = catchIn(locale, new InternalServerErrorException('db down'));

      expect(json).toHaveBeenCalledWith(
        expect.objectContaining({
          errorCode: 'INTERNAL_ERROR',
          message: APP_CATALOGS[locale].errors.codes.INTERNAL_ERROR,
        }),
      );
    },
  );

  it('hides a non-Error throw (including circular objects) behind a 500 too', () => {
    const circular: Record<string, unknown> = {};
    circular['self'] = circular;

    const { status } = catchIn('en', circular);

    expect(status).toHaveBeenCalledWith(500);
  });
});
