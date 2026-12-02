import type { IncomingMessage } from 'node:http';

import { getRequestPath } from '../http/request.utils.js';
import { JSON_CONTENT_TYPE_PATTERN, SIGNED_UPLOAD_PREFIX } from './auth.constants.js';

// Skip JSON body parsing on local signed uploads so receiveSignedUpload() gets an unconsumed stream.
export function isJsonRequest(req: IncomingMessage & { originalUrl?: string }): boolean {
  const path = getRequestPath(req);
  if (path === SIGNED_UPLOAD_PREFIX || path.startsWith(`${SIGNED_UPLOAD_PREFIX}/`)) {
    return false;
  }

  const contentType = req.headers['content-type'];
  return typeof contentType === 'string' && JSON_CONTENT_TYPE_PATTERN.test(contentType);
}
