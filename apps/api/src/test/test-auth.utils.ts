import { HttpStatus } from '@nestjs/common';
import type { NodeAdapter } from '@nestjs/platform-node';

import type { TestUser } from './test-app.types.js';
import { WEB_JSON_HEADERS } from './test.constants.js';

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
