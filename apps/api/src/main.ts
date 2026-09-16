import { Logger } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';

import { AppModule } from './app.module.js';
import { appConfig } from './config/app.config.js';
import { mountAuthHandler } from './core/auth/auth.handler.js';
import { HttpExceptionFilter } from './core/filters/http-exception.filter.js';
import { RequestLoggingInterceptor } from './core/interceptors/request-logging.interceptor.js';
import { createValidationPipe } from './core/pipes/validation.pipe.js';
import { mountStorageHandler } from './core/storage/storage.handler.js';
import { observeInstrument } from './lib/observe/observe.factory.js';
import { DOCS_PATH, setupSwagger } from './lib/swagger/swagger.factory.js';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false,
    instrument: observeInstrument,
  });

  const { nodeEnv, port, webUrl, isProduction } = app.get<ConfigType<typeof appConfig>>(
    appConfig.KEY,
  );

  if (isProduction) {
    app.useLogger(['error', 'warn', 'log']);
  }

  app.enableCors({
    origin: webUrl,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    credentials: true,
  });

  mountAuthHandler(app);

  app.useBodyParser('json');

  mountStorageHandler(app);

  app.useGlobalPipes(createValidationPipe());
  app.useGlobalInterceptors(new RequestLoggingInterceptor());
  app.useGlobalFilters(new HttpExceptionFilter());

  if (!isProduction) {
    await setupSwagger(app);
  }

  app.enableShutdownHooks();

  await app.listen(port);

  Logger.log(`API listening on http://localhost:${port} in ${nodeEnv} mode`, 'Bootstrap');

  if (!isProduction) {
    Logger.log(`API docs on http://localhost:${port}/${DOCS_PATH}`, 'Bootstrap');
  }
}

bootstrap().catch((error: unknown) => {
  Logger.error(
    'Failed to start the API',
    error instanceof Error ? error.stack : String(error),
    'Bootstrap',
  );
  process.exit(1);
});
