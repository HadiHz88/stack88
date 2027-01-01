import type { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface.js';
import type { NestNodeApplication, NodeRequest } from '@nestjs/platform-node';

import { REQUEST_ID_HEADER } from '@project-manager/schemas';

import { CORS_ALLOWED_METHODS } from './app.constants.js';
import { getRequestPath } from './core/http/request.utils.js';
import { AUTH_BASE_PATH } from './lib/better-auth/better-auth.constants.js';

// CSP is off so Scalar at /docs can load its bundle; cross-origin resources let the web app embed
// the avatars this API streams.
export function createSecurityHeadersOptions(
  isProduction: boolean,
): Parameters<NestNodeApplication['useSecurityHeaders']>[0] {
  return {
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    xFrameOptions: { action: 'deny' },
    strictTransportSecurity: isProduction,
  };
}

export function createCorsOptions(originsWithHost: readonly string[]): CorsOptions {
  return {
    origin: (origin, callback) => {
      callback(null, origin !== undefined && originsWithHost.includes(origin));
    },
    methods: CORS_ALLOWED_METHODS,
    // Lets the web app show the id of a failed request.
    exposedHeaders: [REQUEST_ID_HEADER],
    credentials: true,
  };
}

// Fetch-metadata + Origin/Host CSRF protection; Better Auth enforces its own origin check on /api/auth.
export function createCsrfOptions(
  originsWithHost: readonly string[],
): Parameters<NestNodeApplication['enableCsrfProtection']>[0] {
  return {
    trustedOrigins: [...originsWithHost],
    exclude: (req: NodeRequest) => {
      const path = getRequestPath(req);
      return path === AUTH_BASE_PATH || path.startsWith(`${AUTH_BASE_PATH}/`);
    },
  };
}
