import { randomUUID } from 'node:crypto';
import { VersioningType } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import {
  NodeAdapter,
  type NestNodeApplication,
  type NodeRequest,
  type NodeResponse,
} from '@nestjs/platform-node';

import { ERROR_CODES, type ApiErrorBody } from '@monostack-kit/schemas';

import { appConfig } from './config/configs/app.config.js';
import { HttpExceptionFilter } from './core/filters/http-exception.filter.js';
import { RequestLoggingInterceptor } from './core/interceptors/request-logging.interceptor.js';
import { createValidationPipe } from './core/pipes/validation.pipe.js';
import { AUTH_BASE_PATH } from './lib/better-auth/better-auth.factory.js';
import { setupSwagger } from './lib/swagger/swagger.factory.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const REQUEST_ID_HEADER = 'x-request-id';
const VALID_REQUEST_ID = /^[A-Za-z0-9._-]{1,128}$/;

export function createHttpAdapter(): NodeAdapter {
  const { trustedProxies } = appConfig();

  return new NodeAdapter({
    trustProxy: trustedProxies.length > 0 ? trustedProxies : false,
  });
}

export async function configureApp(app: NestNodeApplication): Promise<void> {
  const { trustedOrigins, docs, isProduction } = app.get<ConfigType<typeof appConfig>>(
    appConfig.KEY,
  );
  const webOrigins = trustedOrigins.filter((origin) => /^https?:\/\//.test(origin));

  app.use((req: NodeRequest, res: NodeResponse, next: (error?: unknown) => void) => {
    const incoming = req.headers[REQUEST_ID_HEADER];
    const requestId =
      typeof incoming === 'string' && VALID_REQUEST_ID.test(incoming) ? incoming : randomUUID();

    req.headers[REQUEST_ID_HEADER] = requestId;
    res.setHeader(REQUEST_ID_HEADER, requestId);

    res.setHeader('x-content-type-options', 'nosniff');
    res.setHeader('referrer-policy', 'no-referrer');
    res.setHeader('x-frame-options', 'DENY');
    res.setHeader('x-dns-prefetch-control', 'off');

    if (isProduction) {
      res.setHeader('strict-transport-security', 'max-age=31536000; includeSubDomains');
    }

    next();
  });

  app.enableCors({
    origin: (origin, callback) => {
      callback(null, origin !== undefined && webOrigins.includes(origin));
    },
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    credentials: true,
  });

  // CORS hides responses from untrusted origins but does not block same-site
  // simple/form writes carrying Lax cookies. Better Auth checks `/api/auth/*` itself.
  app.use((req: NodeRequest, res: NodeResponse, next: (error?: unknown) => void) => {
    const path = req.originalUrl ?? req.url ?? '';
    const { origin, host } = req.headers;

    if (
      SAFE_METHODS.has(req.method ?? '') ||
      path.startsWith(AUTH_BASE_PATH) ||
      origin === undefined ||
      trustedOrigins.includes(origin) ||
      URL.parse(origin)?.host === host
    ) {
      next();
      return;
    }

    const body: ApiErrorBody = {
      statusCode: 403,
      error: 'Forbidden',
      errorCode: ERROR_CODES.INVALID_ORIGIN,
      message: `A write from ${origin} is refused: it is not a trusted origin.`,
    };

    res.status(body.statusCode).json(body);
  });

  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });

  app.useGlobalPipes(createValidationPipe());
  app.useGlobalInterceptors(new RequestLoggingInterceptor());
  app.useGlobalFilters(new HttpExceptionFilter());

  if (docs) {
    await setupSwagger(app);
  }

  app.enableShutdownHooks();
}
