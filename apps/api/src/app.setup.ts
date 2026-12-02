import type { ConfigType } from '@nestjs/config';
import {
  NodeAdapter,
  type NestNodeApplication,
  type NodeRequest,
  type NodeResponse,
} from '@nestjs/platform-node';

import type { ApiErrorBody } from '@monostack-kit/schemas';

import { appConfig } from './config/app.config.js';
import { HttpExceptionFilter } from './core/filters/http-exception.filter.js';
import { RequestLoggingInterceptor } from './core/interceptors/request-logging.interceptor.js';
import { createValidationPipe } from './core/pipes/validation.pipe.js';
import { mountStorageHandler } from './core/storage/storage.handler.js';
import { AUTH_BASE_PATH } from './lib/better-auth/better-auth.factory.js';
import { setupSwagger } from './lib/swagger/swagger.factory.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export function createHttpAdapter(): NodeAdapter {
  const { trustedProxies } = appConfig();

  return new NodeAdapter({
    trustProxy: trustedProxies.length > 0 ? trustedProxies : false,
  });
}

export async function configureApp(app: NestNodeApplication): Promise<void> {
  const { trustedOrigins, docs } = app.get<ConfigType<typeof appConfig>>(appConfig.KEY);
  const webOrigins = trustedOrigins.filter((origin) => /^https?:\/\//.test(origin));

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
      errorCode: 'INVALID_ORIGIN',
      message: `A write from ${origin} is refused: it is not a trusted origin.`,
    };

    res.status(body.statusCode).json(body);
  });

  mountStorageHandler(app);

  app.useGlobalPipes(createValidationPipe());
  app.useGlobalInterceptors(new RequestLoggingInterceptor());
  app.useGlobalFilters(new HttpExceptionFilter());

  if (docs) {
    await setupSwagger(app);
  }

  app.enableShutdownHooks();
}
