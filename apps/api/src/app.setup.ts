import { VersioningType } from '@nestjs/common';
import { I18nService } from '@nestjs/i18n';
import { NodeAdapter, type NestNodeApplication } from '@nestjs/platform-node';

import { DEFAULT_API_VERSION, WEB_ORIGIN_PATTERN } from './app.constants.js';
import {
  createCorsOptions,
  createCsrfOptions,
  createSecurityHeadersOptions,
} from './app.options.js';
import { appConfig, type AppConfig } from './config/configs/app.config.js';
import { getAuthOpenApiFragment } from './core/auth/auth-openapi.utils.js';
import { HttpExceptionFilter } from './core/filters/http-exception.filter.js';
import { applyRequestId } from './core/http/request-id.utils.js';
import { RequestLoggingInterceptor } from './core/interceptors/request-logging.interceptor.js';
import { createValidationPipe } from './core/pipes/validation.factory.js';
import { AUTH_BASE_PATH } from './lib/better-auth/better-auth.constants.js';
import { setupSwagger } from './lib/swagger/swagger.setup.js';

export function createHttpAdapter(): NodeAdapter {
  const { trustedProxies } = appConfig();

  return new NodeAdapter({
    trustProxy: trustedProxies.length > 0 ? trustedProxies : false,
  });
}

export async function configureApp(app: NestNodeApplication): Promise<void> {
  const { trustedOrigins, docs, isProduction } = app.get<AppConfig>(appConfig.KEY);
  const webOrigins = trustedOrigins.filter((origin) => WEB_ORIGIN_PATTERN.test(origin));

  app.use(applyRequestId);
  app.useSecurityHeaders(createSecurityHeadersOptions(isProduction));
  app.enableCors(createCorsOptions(webOrigins));
  app.enableCsrfProtection(createCsrfOptions(webOrigins));
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: DEFAULT_API_VERSION });

  app.useGlobalPipes(createValidationPipe());
  app.useGlobalInterceptors(new RequestLoggingInterceptor());
  app.useGlobalFilters(new HttpExceptionFilter(app.get(I18nService)));

  if (docs) {
    const authFragment = await getAuthOpenApiFragment(app);
    setupSwagger(app, { ...authFragment, basePath: AUTH_BASE_PATH });
  }

  app.enableShutdownHooks();
}
