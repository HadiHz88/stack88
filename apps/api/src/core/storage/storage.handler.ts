import { resolve } from 'node:path';
import type { ConfigType } from '@nestjs/config';
import type { NestNodeApplication, NodeRequest, NodeResponse } from '@nestjs/platform-node';

import type { ApiErrorBody } from '@monostack-kit/schemas';

import { storageConfig } from '../../config/storage.config.js';
import { LocalStorageService } from './local-storage.service.js';
import { StorageService } from './storage.service.js';

export function mountStorageHandler(app: NestNodeApplication): void {
  const config = app.get<ConfigType<typeof storageConfig>>(storageConfig.KEY);
  const storage = app.get(StorageService);

  if (config.provider !== 'local' || !(storage instanceof LocalStorageService)) {
    return;
  }

  app.use(
    config.local.uploadPath,
    (request: NodeRequest, response: NodeResponse, next: (err?: unknown) => void) => {
      if (request.method !== 'PUT') {
        next();
        return;
      }

      const token =
        typeof request.query?.token === 'string'
          ? request.query.token
          : (new URL(request.url ?? '', 'http://localhost').searchParams.get('token') ?? '');
      const contentLength = Number(request.headers['content-length']);

      storage
        .completeUpload(token, request, contentLength)
        .then((key) => {
          if (key === undefined) {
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
    },
  );

  app.useStaticAssets(resolve(config.local.directory), { prefix: config.local.path });
}
