import { ConsoleLogger, Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestNodeApplication } from '@nestjs/platform-node';

import { REDACTED_LOG_FIELDS } from './app.constants.js';
import { AppModule } from './app.module.js';
import { configureApp, createHttpAdapter } from './app.setup.js';
import { appConfig, type AppConfig } from './config/configs/app.config.js';
import { isProduction } from './config/env.js';
import { observeInstrument } from './lib/observe/observe.setup.js';
import { DOCS_PATH } from './lib/swagger/swagger.constants.js';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestNodeApplication>(AppModule, createHttpAdapter(), {
    // @thallesp/nestjs-better-auth re-enables JSON parsing outside `/api/auth/*`.
    bodyParser: false,
    instrument: observeInstrument,
    logger: new ConsoleLogger({
      json: isProduction,
      flattenParams: isProduction,
      logLevels: isProduction ? ['error', 'warn', 'log'] : undefined,
      redact: REDACTED_LOG_FIELDS,
    }),
    routeConflictPolicy: { duplicate: 'error', shadow: 'warn' },
    return503OnClosing: true,
  });

  await configureApp(app);

  const { nodeEnv, port, docs } = app.get<AppConfig>(appConfig.KEY);

  await app.listen(port);

  Logger.log(`API listening on http://localhost:${port} in ${nodeEnv} mode`, 'Bootstrap');

  if (docs) {
    Logger.log(`API docs on http://localhost:${port}/${DOCS_PATH}`, 'Bootstrap');
  }
}

try {
  await bootstrap();
} catch (error: unknown) {
  Logger.error(
    'Failed to start the API',
    error instanceof Error ? error.stack : String(error),
    'Bootstrap',
  );
  process.exit(1);
}
