import { STORAGE_SIGNED_PATH } from '../../config/configs/storage.constants.js';

export const JSON_BODY_LIMIT = '1mb';
export const AUTH_CACHE_PREFIX = 'better-auth:';
export const JSON_CONTENT_TYPE_PATTERN = /^application\/(?:[\w.+-]+\+)?json(?:\s*;|$)/i;
export const SIGNED_UPLOAD_PREFIX = `/${STORAGE_SIGNED_PATH}`;

export const AUTH_OPENAPI_TAG = 'Auth';

// better-auth names its models `User`, `Session`, `Account` and `Verification`,
// which are the first names this API would pick for its own. Prefixing keeps
// the merge from ever depending on which document was generated first.
export const AUTH_OPENAPI_SCHEMA_PREFIX = 'Auth';
export const AUTH_OPENAPI_SCHEMA_REF = '#/components/schemas/';
