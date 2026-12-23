import { Logger } from '@nestjs/common';
import type { NodeRequest, NodeResponse } from '@nestjs/platform-node';

import { REQUEST_ID_HEADER } from './request-id.constants.js';
import { getRequestPath } from './request.utils.js';

const logger = new Logger('Http');

// A middleware, not an interceptor: interceptors only run once a route matched and its guards
// passed, so they miss every 401, 403, 429 and 404, and the routes the auth library serves.
export function logRequest(req: NodeRequest, res: NodeResponse, next: () => void): void {
  const start = Date.now();
  // Strip query parameters so signed-URL signatures are never logged.
  const url = getRequestPath(req);

  res.once('finish', () => {
    const requestId = req.headers[REQUEST_ID_HEADER];

    logger.log('HTTP request', {
      ...(typeof requestId === 'string' ? { requestId } : {}),
      method: req.method,
      url,
      statusCode: res.statusCode,
      durationMs: Date.now() - start,
    });
  });

  next();
}
