import type { IncomingMessage } from 'node:http';

import { JSON_CONTENT_TYPE_PATTERN } from './auth.constants.js';

export function isJsonRequest(req: IncomingMessage): boolean {
  const contentType = req.headers['content-type'];
  return typeof contentType === 'string' && JSON_CONTENT_TYPE_PATTERN.test(contentType);
}
