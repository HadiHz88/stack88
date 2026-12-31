import { beforeAll, describe, expect, it } from 'vitest';

import { userSchema } from '@project-manager/schemas';

import { createInMemoryTestApp } from '../../test/test-app.factory.js';
import type { TestApp } from '../../test/test-app.types.js';
import { signUp } from '../../test/test-auth.utils.js';
import { SESSION_COOKIE_PATTERN, WEB_JSON_HEADERS } from '../../test/test.constants.js';

describe('Users (e2e)', () => {
  let api: TestApp;

  beforeAll(async () => {
    api = await createInMemoryTestApp();
    return api.close;
  });

  it('protects /v1/users/me and returns the signed-in user after sign-up', async () => {
    const anonymous = await api.adapter.inject({ method: 'GET', url: '/v1/users/me' });
    expect(anonymous.statusCode).toBe(401);

    const cookie = await signUp(api.adapter, {
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'super-secure-password',
    });
    expect(cookie).toMatch(SESSION_COOKIE_PATTERN);

    const me = await api.adapter.inject({
      method: 'GET',
      url: '/v1/users/me',
      headers: { cookie },
    });
    expect(me.statusCode).toBe(200);
    expect(userSchema.parse(me.json())).toMatchObject({
      email: 'ada@example.com',
      name: 'Ada Lovelace',
      role: 'user',
    });
  });

  it('renames the signed-in user, as /me and the session both report', async () => {
    const cookie = await signUp(api.adapter, {
      name: 'Linus Torvalds',
      email: 'linus@example.com',
      password: 'super-secure-password',
    });
    const renamed = await api.adapter.inject({
      method: 'PATCH',
      url: '/v1/users/me',
      headers: { ...WEB_JSON_HEADERS, cookie },
      payload: JSON.stringify({ name: '  Linus B. Torvalds ' }),
    });
    expect(userSchema.parse(renamed.json()).name).toBe('Linus B. Torvalds');

    const session = await api.adapter.inject({
      method: 'GET',
      url: '/api/auth/get-session',
      headers: { cookie },
    });
    expect(session.json()).toMatchObject({ user: { name: 'Linus B. Torvalds' } });
  });
});
