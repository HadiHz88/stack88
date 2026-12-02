import { randomUUID } from 'node:crypto';
import { VersioningType } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import {
  NodeAdapter,
  type NestNodeApplication,
  type NodeRequest,
  type NodeResponse,
} from '@nestjs/platform-node';

import { appConfig } from './config/configs/app.config.js';
import { HttpExceptionFilter } from './core/filters/http-exception.filter.js';
import { RequestLoggingInterceptor } from './core/interceptors/request-logging.interceptor.js';
import { createValidationPipe } from './core/pipes/validation.pipe.js';
import { AUTH_BASE_PATH } from './lib/better-auth/better-auth.factory.js';
import { setupSwagger } from './lib/swagger/swagger.factory.js';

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

    next();
  });

  // Disable CSP so Scalar at /docs can load its bundle; allow cross-origin embeds for signed storage assets.
  app.useSecurityHeaders({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    xFrameOptions: { action: 'deny' },
    strictTransportSecurity: isProduction,
  });

  app.enableCors({
    origin: (origin, callback) => {
      callback(null, origin !== undefined && webOrigins.includes(origin));
    },
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    credentials: true,
  });

  // Fetch-metadata + Origin/Host CSRF protection; Better Auth enforces its own origin check on /api/auth.
  app.enableCsrfProtection({
    trustedOrigins: webOrigins,
    exclude: (req: NodeRequest) => {
      const path = (req.originalUrl ?? req.url ?? '').split('?')[0] ?? '';
      return path === AUTH_BASE_PATH || path.startsWith(`${AUTH_BASE_PATH}/`);
    },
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
