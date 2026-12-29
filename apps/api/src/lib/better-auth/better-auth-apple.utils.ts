import { sign } from 'node:crypto';

import {
  AUTH_APPLE_ORIGIN,
  AUTH_APPLE_SECRET_EXPIRES_IN_SECONDS,
} from './better-auth.constants.js';
import type { AppleKeyOptions } from './better-auth.types.js';

const MILLISECONDS_PER_SECOND = 1000;

function encode(value: object): string {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

// Apple takes a token signed with the developer's key where others take a fixed secret.
export function appleClientSecret({ clientId, teamId, keyId, privateKey }: AppleKeyOptions) {
  const now = Math.floor(Date.now() / MILLISECONDS_PER_SECOND);
  const unsigned = [
    encode({ alg: 'ES256', kid: keyId }),
    encode({
      iss: teamId,
      sub: clientId,
      aud: AUTH_APPLE_ORIGIN,
      iat: now,
      exp: now + AUTH_APPLE_SECRET_EXPIRES_IN_SECONDS,
    }),
  ].join('.');
  // JWTs carry the raw signature, where Node defaults to DER.
  const signature = sign('sha256', Buffer.from(unsigned), {
    key: privateKey,
    dsaEncoding: 'ieee-p1363',
  });

  return `${unsigned}.${signature.toString('base64url')}`;
}
