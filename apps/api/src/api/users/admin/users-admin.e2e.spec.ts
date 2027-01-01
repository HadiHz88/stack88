import { getDrizzleToken } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import { beforeAll, describe, expect, it } from 'vitest';

import { SUPPORTED_LOCALES } from '@stack88/i18n';
import {
  apiErrorSchema,
  ERROR_CODES,
  managedUserPageSchema,
  userSchema,
  type ManagedUserPage,
} from '@stack88/schemas';

import { APP_CATALOGS } from '../../../core/i18n/i18n.constants.js';
import type { DrizzleDb } from '../../../database/database.types.js';
import { users } from '../../../database/schema/users.js';
import { createInMemoryTestApp } from '../../../test/test-app.factory.js';
import type { TestApp, TestUser } from '../../../test/test-app.types.js';
import { signUp } from '../../../test/test-auth.utils.js';
import { WEB_JSON_HEADERS } from '../../../test/test.constants.js';

const PASSWORD = 'super-secure-password';
const MISSING_ID = '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13';
const people = {
  admin: { name: 'Margaret Hamilton', email: 'margaret@example.com', password: PASSWORD },
  ada: { name: 'Ada Lovelace', email: 'ada@example.com', password: PASSWORD },
  grace: { name: 'Grace Hopper', email: 'grace@navy.example', password: PASSWORD },
  linus: { name: 'Linus Torvalds', email: 'linus@example.com', password: PASSWORD },
} satisfies Record<string, TestUser>;

describe('Users administration (e2e)', () => {
  let api: TestApp;
  const cookies: Partial<Record<keyof typeof people, string>> = {};
  const ids: Partial<Record<keyof typeof people, string>> = {};

  const cookieOf = (who: keyof typeof people) => cookies[who] ?? '';
  const idOf = (who: keyof typeof people) => ids[who] ?? '';

  const send = (
    who: keyof typeof people,
    method: 'GET' | 'PUT' | 'POST' | 'PATCH',
    url: string,
    { payload, language = 'en' }: { payload?: unknown; language?: string } = {},
  ) =>
    api.adapter.inject({
      method,
      url,
      headers: { ...WEB_JSON_HEADERS, cookie: cookieOf(who), 'accept-language': language },
      ...(payload === undefined ? {} : { payload: JSON.stringify(payload) }),
    });

  const list = async (query: string): Promise<ManagedUserPage> => {
    const response = await send('admin', 'GET', `/v1/users${query}`);
    expect(response.statusCode).toBe(200);
    return managedUserPageSchema.parse(response.json());
  };

  const signIn = (who: keyof typeof people) =>
    api.adapter.inject({
      method: 'POST',
      url: '/api/auth/sign-in/email',
      headers: WEB_JSON_HEADERS,
      payload: JSON.stringify({ email: people[who].email, password: PASSWORD }),
    });

  beforeAll(async () => {
    api = await createInMemoryTestApp();

    for (const who of Object.keys(people) as (keyof typeof people)[]) {
      cookies[who] = await signUp(api.adapter, people[who]);
      const me = await send(who, 'GET', '/v1/users/me');
      ids[who] = userSchema.parse(me.json()).id;
    }

    const db = api.app.get<DrizzleDb>(getDrizzleToken());
    await db
      .update(users)
      .set({ role: 'admin' })
      .where(eq(users.id, idOf('admin')));

    return api.close;
  });

  it('keeps every admin route from a user who is not an admin', async () => {
    const selection = { userIds: [idOf('grace')] };
    const responses = await Promise.all([
      send('ada', 'GET', '/v1/users'),
      send('ada', 'PUT', '/v1/users/role', { payload: { ...selection, role: 'admin' } }),
      send('ada', 'POST', '/v1/users/ban', { payload: selection }),
      send('ada', 'POST', '/v1/users/unban', { payload: selection }),
    ]);

    expect(responses.map((response) => response.statusCode)).toEqual([403, 403, 403, 403]);
  });

  it('searches names and emails together, filters by role, sorts and pages', async () => {
    expect((await list('?q=NAVY')).items.map((user) => user.name)).toEqual(['Grace Hopper']);
    expect((await list('?q=linus')).items.map((user) => user.email)).toEqual(['linus@example.com']);
    expect((await list('?role=admin')).items.map((user) => user.name)).toEqual([
      'Margaret Hamilton',
    ]);

    const page = await list('?sort=email&pageSize=2&page=2');
    expect(page).toMatchObject({ total: 4, page: 2, pageSize: 2 });
    expect(page.items.map((user) => user.email)).toEqual([
      'linus@example.com',
      'margaret@example.com',
    ]);
  });

  it('changes roles in bulk, and the users see it on their next request', async () => {
    const promote = await send('admin', 'PUT', '/v1/users/role', {
      payload: {
        userIds: [idOf('ada'), idOf('linus')],
        role: 'admin',
      },
    });
    expect(promote.json()).toEqual({ updated: 2 });

    const me = await send('ada', 'GET', '/v1/users/me');
    expect(userSchema.parse(me.json()).role).toBe('admin');

    await send('admin', 'PUT', '/v1/users/role', {
      payload: {
        userIds: [idOf('ada'), idOf('linus')],
        role: 'user',
      },
    });
    expect((await send('ada', 'GET', '/v1/users')).statusCode).toBe(403);
  });

  it('counts only the users that exist', async () => {
    const unban = await send('admin', 'POST', '/v1/users/unban', {
      payload: { userIds: [idOf('ada'), MISSING_ID] },
    });

    expect(unban.json()).toEqual({ updated: 1 });
  });

  it('bans: the session ends and sign-in is refused until the ban is lifted', async () => {
    const ban = await send('admin', 'POST', '/v1/users/ban', {
      payload: { userIds: [idOf('grace')] },
    });
    expect(ban.json()).toEqual({ updated: 1 });

    expect((await send('grace', 'GET', '/v1/users/me')).statusCode).toBe(401);
    expect((await signIn('grace')).statusCode).not.toBe(200);
    expect((await list('?q=grace')).items[0]?.banned).toBe(true);

    const unban = await send('admin', 'POST', '/v1/users/unban', {
      payload: { userIds: [idOf('grace')] },
    });
    expect(unban.json()).toEqual({ updated: 1 });
    expect((await signIn('grace')).statusCode).toBe(200);
  });

  it.each(SUPPORTED_LOCALES)(
    'refuses in %s to let admins ban themselves or drop their own role',
    async (language) => {
      const selfBan = await send('admin', 'POST', '/v1/users/ban', {
        payload: { userIds: [idOf('admin')] },
        language,
      });
      expect(selfBan.statusCode).toBe(400);
      const selfBanError = apiErrorSchema.parse(selfBan.json());
      expect(selfBanError.errorCode).toBe(ERROR_CODES.CANNOT_MODIFY_SELF);
      expect(selfBanError.message).toBe(APP_CATALOGS[language].errors.codes.CANNOT_MODIFY_SELF);

      const selfDemote = await send('admin', 'PUT', '/v1/users/role', {
        payload: {
          userIds: [idOf('admin')],
          role: 'user',
        },
      });
      expect(selfDemote.json()).toMatchObject({ errorCode: ERROR_CODES.CANNOT_MODIFY_SELF });
      expect((await list('?role=admin')).total).toBe(1);
    },
  );

  it('serves none of better-auth’s own user-management routes', async () => {
    const responses = await Promise.all([
      send('admin', 'GET', '/api/auth/admin/list-users'),
      send('admin', 'POST', '/api/auth/admin/ban-user', { payload: { userId: idOf('ada') } }),
      send('ada', 'POST', '/api/auth/update-user', { payload: { name: 'Someone Else' } }),
    ]);

    expect(responses.map((response) => response.statusCode)).toEqual([404, 404, 404]);
  });
});
