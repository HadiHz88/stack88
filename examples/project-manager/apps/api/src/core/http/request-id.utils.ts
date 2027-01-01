import { randomUUID } from 'node:crypto';
import type { NodeRequest, NodeResponse } from '@nestjs/platform-node';

import { REQUEST_ID_HEADER } from '@project-manager/schemas';

import { VALID_REQUEST_ID_PATTERN } from './request-id.constants.js';

export function applyRequestId(
  req: NodeRequest,
  res: NodeResponse,
  next: (error?: unknown) => void,
): void {
  const incoming = req.headers[REQUEST_ID_HEADER];
  const requestId =
    typeof incoming === 'string' && VALID_REQUEST_ID_PATTERN.test(incoming)
      ? incoming
      : randomUUID();

  req.headers[REQUEST_ID_HEADER] = requestId;
  res.setHeader(REQUEST_ID_HEADER, requestId);

  next();
}
