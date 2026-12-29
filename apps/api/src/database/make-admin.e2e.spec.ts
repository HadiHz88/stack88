import { getDrizzleToken } from '@nestjs/drizzle';
import { beforeAll, describe, expect, it } from 'vitest';

import { createInMemoryTestApp } from '../test/test-app.factory.js';
import type { TestApp } from '../test/test-app.types.js';
import { signUp } from '../test/test-auth.utils.js';
import type { DrizzleDb } from './database.types.js';
import { makeAdmin } from './make-admin.utils.js';

const password = 'super-secure-password';

describe('makeAdmin (e2e)', () => {
  let api: TestApp;
  let db: DrizzleDb;

  const listUsers = async (cookie: string) =>
    (await api.adapter.inject({ method: 'GET', url: '/v1/users', headers: { cookie } })).statusCode;

  beforeAll(async () => {
    api = await createInMemoryTestApp();
    db = api.app.get<DrizzleDb>(getDrizzleToken());
    return api.close;
  });

  it('opens the admin routes to that account only, however its email is typed', async () => {
    const ada = await signUp(api.adapter, { name: 'Ada', email: 'Ada@example.com', password });
    const grace = await signUp(api.adapter, {
      name: 'Grace',
      email: 'grace@example.com',
      password,
    });
    expect(await listUsers(ada)).toBe(403);

    expect(await makeAdmin(db, 'ADA@example.com')).toMatchObject({ name: 'Ada', role: 'admin' });

    expect(await listUsers(ada)).toBe(200);
    expect(await listUsers(grace)).toBe(403);
  });

  it('returns nothing when no account uses the email', async () => {
    expect(await makeAdmin(db, 'nobody@example.com')).toBeUndefined();
  });
});
