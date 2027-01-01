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

import arErrors from '@project-manager/i18n/locales/ar/errors.json' with { type: 'json' };
import enErrors from '@project-manager/i18n/locales/en/errors.json' with { type: 'json' };
import frErrors from '@project-manager/i18n/locales/fr/errors.json' with { type: 'json' };

import { createI18nOptions } from '../i18n/i18n.options.js';
import { HttpExceptionFilter } from './http-exception.filter.js';

const CATALOGS = { en: enErrors, fr: frErrors, ar: arErrors };
const LOCALES = ['en', 'fr', 'ar'] as const;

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

  it.each(LOCALES)('translates a 404 into %s and keeps its errorCode', (locale) => {
    const { status, json } = catchIn(locale, new NotFoundException('No such post'));

    expect(status).toHaveBeenCalledWith(404);
    expect(json).toHaveBeenCalledWith({
      statusCode: 404,
      error: 'Not Found',
      errorCode: 'NOT_FOUND',
      message: CATALOGS[locale].codes.NOT_FOUND,
    });
  });

  it.each(LOCALES)('translates the throttler 429 into %s', (locale) => {
    const { json } = catchIn(locale, new ThrottlerException());

    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 429,
        errorCode: 'TOO_MANY_REQUESTS',
        message: CATALOGS[locale].codes.TOO_MANY_REQUESTS,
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

  it('translates the message of a known errorCode from HttpExceptionOptions', () => {
    const { json } = catchIn(
      'fr',
      new BadRequestException('Invalid payload', { errorCode: 'VALIDATION_FAILED' }),
    );

    expect(json).toHaveBeenCalledWith({
      statusCode: 400,
      error: 'Bad Request',
      errorCode: 'VALIDATION_FAILED',
      message: frErrors.codes.VALIDATION_FAILED,
    });
  });

  it('forwards an errorCode outside the dictionary unchanged with the generic message', () => {
    const { json } = catchIn(
      'ar',
      new BadRequestException('Internal wording', { errorCode: 'NOT_IN_THE_DICTIONARY' }),
    );

    expect(json).toHaveBeenCalledWith({
      statusCode: 400,
      error: 'Bad Request',
      errorCode: 'NOT_IN_THE_DICTIONARY',
      message: arErrors.codes.BAD_REQUEST,
    });
  });

  it('translates a thrower i18nKey with its args and strips both from the envelope', () => {
    const { json } = catchIn(
      'fr',
      new BadRequestException({
        i18nKey: 'errors.validation.not_multiple_of',
        args: { divisor: 5 },
      }),
    );

    expect(json).toHaveBeenCalledWith({
      statusCode: 400,
      error: 'Bad Request',
      errorCode: 'BAD_REQUEST',
      message: 'Utilisez un multiple de 5.',
    });
  });

  it('falls back to the errorCode message when a thrower i18nKey does not exist', () => {
    const { json } = catchIn('fr', new NotFoundException({ i18nKey: 'errors.codes.NOPE' }));

    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({ errorCode: 'NOT_FOUND', message: frErrors.codes.NOT_FOUND }),
    );
    expect(warn).toHaveBeenCalledWith('Unknown error message key "errors.codes.NOPE"');
  });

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

  it('gives a status without a code the generic copy of its class and no errorCode', () => {
    const { json } = catchIn('fr', new HttpException({}, 409));

    expect(json).toHaveBeenCalledWith({
      statusCode: 409,
      error: 'Conflict',
      message: frErrors.codes.BAD_REQUEST,
    });
  });

  it('preserves a Terminus 503 health check report untouched', () => {
    const report = {
      status: 'error',
      info: {},
      error: { database: { status: 'down', message: 'unreachable' } },
      details: { database: { status: 'down', message: 'unreachable' } },
    };

    const { status, json } = catchIn('fr', new HttpException(report, 503));

    expect(status).toHaveBeenCalledWith(503);
    expect(json).toHaveBeenCalledWith(report);
  });

  it.each(LOCALES)('hides an unexpected error behind a 500 in %s', (locale) => {
    const { status, json } = catchIn(
      locale,
      new Error('connection terminated: password authentication failed'),
    );

    expect(status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith({
      statusCode: 500,
      error: 'Internal Server Error',
      errorCode: 'INTERNAL_ERROR',
      message: CATALOGS[locale].codes.INTERNAL_ERROR,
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

  it('translates an explicit 500 HttpException the same way', () => {
    const { json } = catchIn('ar', new InternalServerErrorException('db down'));

    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        errorCode: 'INTERNAL_ERROR',
        message: arErrors.codes.INTERNAL_ERROR,
      }),
    );
  });

  it('hides a non-Error throw (including circular objects) behind a 500 too', () => {
    const circular: Record<string, unknown> = {};
    circular['self'] = circular;

    const { status } = catchIn('en', circular);

    expect(status).toHaveBeenCalledWith(500);
  });
});
