import { createHmac } from 'node:crypto';
import { HttpStatus } from '@nestjs/common';
import type { NodeAdapter } from '@nestjs/platform-node';
import type { MockInstance } from 'vitest';

import type { TestUser } from './test-app.types.js';
import { BASE32_ALPHABET, BASE32_BITS, TOTP, WEB_JSON_HEADERS } from './test.constants.js';

export function sessionCookie(setCookie: string | string[] | undefined): string {
  const cookies = Array.isArray(setCookie) ? setCookie : [setCookie ?? ''];
  return cookies.map((cookie) => cookie.split(';')[0]).join('; ');
}

// The cookie carries `<token>.<signature>`; better-auth caches the session under the bare token.
export function sessionToken(cookie: string): string {
  const value = /better-auth\.session_token=([^;]+)/.exec(cookie)?.[1] ?? '';
  return decodeURIComponent(value).split('.')[0] ?? '';
}

export async function signUp(adapter: NodeAdapter, user: TestUser): Promise<string> {
  const response = await adapter.inject({
    method: 'POST',
    url: '/api/auth/sign-up/email',
    headers: WEB_JSON_HEADERS,
    payload: JSON.stringify(user),
  });
  if (response.statusCode !== HttpStatus.OK) {
    throw new Error(`Sign-up failed with ${response.statusCode}: ${response.body}`);
  }

  return sessionCookie(response.headers['set-cookie']);
}

export function lastMailedCode(send: MockInstance): string {
  const message: unknown = send.mock.lastCall?.[0];
  const text =
    typeof message === 'object' && message !== null && 'text' in message ? message.text : '';

  return /\b(\d{6})\b/.exec(String(text))?.[1] ?? '';
}

// RFC 6238, as authenticator apps do it.
export function totpFromUri(uri: string): string {
  const secret = new URL(uri).searchParams.get('secret') ?? '';
  const bits = secret
    .replace(/=+$/, '')
    .split('')
    .map((char) => BASE32_ALPHABET.indexOf(char).toString(2).padStart(BASE32_BITS, '0'))
    .join('');
  const key = Buffer.from((bits.match(/.{8}/g) ?? []).map((byte) => Number.parseInt(byte, 2)));
  const counter = Buffer.alloc(TOTP.COUNTER_BYTES);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / TOTP.PERIOD_MS)));
  const digest = createHmac('sha1', key).update(counter).digest();
  const offset = (digest.at(-1) ?? 0) & TOTP.OFFSET_MASK;
  const code = (digest.readUInt32BE(offset) & TOTP.POSITIVE_INT_MASK) % TOTP.CODE_LIMIT;
  return code.toString().padStart(TOTP.DIGITS, '0');
}
