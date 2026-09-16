import type { NestExpressApplication } from '@nestjs/platform-express';
import { toNodeHandler } from 'better-auth/node';
import type { Express } from 'express';

import { AUTH_BASE_PATH } from '../../lib/better-auth/better-auth.factory.js';
import { BetterAuthService } from '../../lib/better-auth/better-auth.service.js';

// better-auth serves its own routes, so they are mounted on the Express
// instance rather than routed by Nest. `app.use(path, ...)` would strip the
// prefix they are mounted on.
export function mountAuthHandler(app: NestExpressApplication): void {
  const expressApp: Express = app.getHttpAdapter().getInstance();

  expressApp.all(`${AUTH_BASE_PATH}/*splat`, toNodeHandler(app.get(BetterAuthService).instance));
}
