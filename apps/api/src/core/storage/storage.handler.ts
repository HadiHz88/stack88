import { resolve } from 'node:path';
import type { ConfigType } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { Express } from 'express';

import type { ApiErrorBody } from '@monostack-kit/schemas';

import { storageConfig } from '../../config/storage.config.js';
import { LocalStorageService } from './local-storage.service.js';
import { StorageService } from './storage.service.js';

// The local provider has no object store in front of it, so the API receives
// the uploads it granted and serves what it wrote. Nothing is mounted for any
// other provider, which reaches its store directly.
export function mountStorageHandler(app: NestExpressApplication): void {
  const config = app.get<ConfigType<typeof storageConfig>>(storageConfig.KEY);
  const storage = app.get(StorageService);

  if (config.provider !== 'local' || !(storage instanceof LocalStorageService)) {
    return;
  }

  const expressApp: Express = app.getHttpAdapter().getInstance();

  expressApp.put(config.local.uploadPath, (request, response, next) => {
    const token = typeof request.query.token === 'string' ? request.query.token : '';
    const contentLength = Number(request.headers['content-length']);

    storage
      .completeUpload(token, request, contentLength)
      .then((key) => {
        if (key === undefined) {
          // This runs on the Express instance, outside Nest, so the filter that
          // normally shapes errors never sees it — hence the envelope by hand.
          const body: Omit<ApiErrorBody, 'ctx'> = {
            statusCode: 403,
            error: 'Forbidden',
            message: 'No upload was granted for this token.',
          };

          response.status(body.statusCode).json(body);
          return;
        }

        response.status(204).end();
      })
      .catch(next);
  });

  app.useStaticAssets(resolve(config.local.directory), { prefix: config.local.path });
}
