import type { NodeRequest, NodeResponse } from '@nestjs/platform-node';

import { AUTH_CLIENT_IP_HEADER } from '../../lib/better-auth/better-auth.constants.js';

export function forwardClientIp(
  req: NodeRequest,
  _res: NodeResponse,
  next: (error?: unknown) => void,
): void {
  if (req.ip === undefined) {
    delete req.headers[AUTH_CLIENT_IP_HEADER];
  } else {
    req.headers[AUTH_CLIENT_IP_HEADER] = req.ip;
  }

  next();
}
