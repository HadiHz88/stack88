export const REDACTED_LOG_FIELDS = ['password', 'token', 'secret', 'authorization', 'cookie'];

export const DEFAULT_THROTTLE_TTL_MS = 60_000;
export const DEFAULT_THROTTLE_LIMIT = 100;

export const DEFAULT_API_VERSION = '1';

export const CORS_ALLOWED_METHODS = ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'];

// An origin with a host (`https://app.example.com`, `tauri://localhost`), not a bare mobile scheme.
export const ORIGIN_WITH_HOST_PATTERN = /^[a-z][a-z0-9+.-]*:\/\/[^/]+$/i;
