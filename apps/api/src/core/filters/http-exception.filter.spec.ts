import {
  BadRequestException,
  HttpException,
  NotFoundException,
  type ArgumentsHost,
} from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { HttpExceptionFilter } from './http-exception.filter.js';

function createHost() {
  const json = vi.fn<(payload: unknown) => void>();
  const status = vi.fn<(code: number) => { json: typeof json }>(() => ({ json }));
  const host = {
    switchToHttp: () => ({ getResponse: () => ({ status }) }),
  } as unknown as ArgumentsHost;

  return { host, status, json };
}

describe('HttpExceptionFilter', () => {
  let filter: HttpExceptionFilter;

  beforeEach(() => {
    filter = new HttpExceptionFilter();
    vi.spyOn(filter['logger'], 'error').mockImplementation(() => undefined);
  });

  it('normalizes a Nest HttpException', () => {
    const { host, status, json } = createHost();

    filter.catch(new NotFoundException('No such post'), host);

    expect(status).toHaveBeenCalledWith(404);
    expect(json).toHaveBeenCalledWith({
      statusCode: 404,
      error: 'Not Found',
      errorCode: 'NOT_FOUND',
      message: 'No such post',
    });
  });

  it('forwards Nest 12 errorCode from HttpExceptionOptions', () => {
    const { host, status, json } = createHost();

    filter.catch(
      new BadRequestException('Email already in use', { errorCode: 'EMAIL_TAKEN' }),
      host,
    );

    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith({
      statusCode: 400,
      error: 'Bad Request',
      errorCode: 'EMAIL_TAKEN',
      message: 'Email already in use',
    });
  });

  it('passes a ctx payload through untouched', () => {
    const { host, json } = createHost();
    const validationErrors = [{ field: 'title', message: 'Required' }];

    filter.catch(
      new BadRequestException({
        statusCode: 400,
        error: 'Bad Request',
        message: 'Invalid payload',
        ctx: { validationErrors },
      }),
      host,
    );

    expect(json).toHaveBeenCalledWith({
      statusCode: 400,
      error: 'Bad Request',
      message: 'Invalid payload',
      ctx: { validationErrors },
    });
  });

  it('falls back to the status reason phrase when no message is given', () => {
    const { host, json } = createHost();

    filter.catch(new HttpException({}, 409), host);

    expect(json).toHaveBeenCalledWith({
      statusCode: 409,
      error: 'Conflict',
      message: 'Conflict',
    });
  });

  it('picks the first string out of a message array', () => {
    const { host, json } = createHost();

    filter.catch(new BadRequestException({ message: ['title must not be empty'] }), host);

    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'title must not be empty' }),
    );
  });

  it('preserves a Terminus 503 health check report untouched', () => {
    const { host, status, json } = createHost();
    const report = {
      status: 'error',
      info: {},
      error: { database: { status: 'down', message: 'unreachable' } },
      details: { database: { status: 'down', message: 'unreachable' } },
    };

    filter.catch(new HttpException(report, 503), host);

    expect(status).toHaveBeenCalledWith(503);
    expect(json).toHaveBeenCalledWith(report);
  });

  it('hides an unexpected error behind a 500', () => {
    const { host, status, json } = createHost();

    filter.catch(new Error('connection terminated: password authentication failed'), host);

    expect(status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith({
      statusCode: 500,
      error: 'Internal Server Error',
      errorCode: 'INTERNAL_ERROR',
      message: 'Internal server error',
    });
  });

  it('hides a non-Error throw (including circular objects) behind a 500 too', () => {
    const { host, status } = createHost();
    const circular: Record<string, unknown> = {};
    circular['self'] = circular;

    filter.catch(circular, host);

    expect(status).toHaveBeenCalledWith(500);
  });
});
