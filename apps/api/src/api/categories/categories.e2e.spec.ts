import { getDrizzleToken } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import { beforeAll, describe, expect, it } from 'vitest';

import {
  apiErrorSchema,
  categoryPageSchema,
  categorySchema,
  ERROR_CODES,
  type Category,
} from '@stack88/schemas';

import type { DrizzleDb } from '../../database/database.types.js';
import { users } from '../../database/schema/users.js';
import { createInMemoryTestApp } from '../../test/test-app.factory.js';
import type { TestApp } from '../../test/test-app.types.js';
import { signUp } from '../../test/test-auth.utils.js';
import { WEB_JSON_HEADERS } from '../../test/test.constants.js';

const PASSWORD = 'super-secure-password';
const ADMIN = { name: 'Margaret Hamilton', email: 'margaret@example.com', password: PASSWORD };
const USER = { name: 'Ada Lovelace', email: 'ada@example.com', password: PASSWORD };
const MISSING_ID = '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13';

describe('Categories (e2e)', () => {
  let api: TestApp;
  let adminCookie: string;
  let userCookie: string;

  const send = (
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
    url: string,
    { cookie = adminCookie, payload }: { cookie?: string; payload?: unknown } = {},
  ) =>
    api.adapter.inject({
      method,
      url,
      headers: { ...WEB_JSON_HEADERS, cookie },
      ...(payload === undefined ? {} : { payload: JSON.stringify(payload) }),
    });

  const create = async (name: string): Promise<Category> => {
    const response = await send('POST', '/v1/categories', { payload: { name } });
    expect(response.statusCode).toBe(201);
    return categorySchema.parse(response.json());
  };

  beforeAll(async () => {
    api = await createInMemoryTestApp();
    adminCookie = await signUp(api.adapter, ADMIN);
    userCookie = await signUp(api.adapter, USER);
    await api.app
      .get<DrizzleDb>(getDrizzleToken())
      .update(users)
      .set({ role: 'admin' })
      .where(eq(users.email, ADMIN.email));

    return api.close;
  });

  it('lets anyone list them, by name, and only admins change them', async () => {
    await create('Travel');
    await create('Cooking');

    const list = await api.adapter.inject({ method: 'GET', url: '/v1/categories' });
    expect(list.statusCode).toBe(200);
    expect(categoryPageSchema.parse(list.json()).items.map(({ name }) => name)).toEqual([
      'Cooking',
      'Travel',
    ]);

    const pastTheEnd = await api.adapter.inject({ method: 'GET', url: '/v1/categories?page=5' });
    expect(categoryPageSchema.parse(pastTheEnd.json())).toMatchObject({ items: [], total: 2 });

    const asUser = { cookie: userCookie };
    const refused = await Promise.all([
      send('POST', '/v1/categories', { ...asUser, payload: { name: 'Mine' } }),
      send('PATCH', `/v1/categories/${MISSING_ID}`, { ...asUser, payload: { name: 'Mine' } }),
      send('DELETE', `/v1/categories/${MISSING_ID}`, asUser),
    ]);
    expect(refused.map((response) => response.statusCode)).toEqual([403, 403, 403]);

    const anonymous = await send('POST', '/v1/categories', { cookie: '', payload: { name: 'A' } });
    expect(anonymous.statusCode).toBe(401);
  });

  it('keeps the slug through a rename', async () => {
    const category = await create('Développement');
    expect(category.slug).toBe('developpement');

    const renamed = await send('PATCH', `/v1/categories/${category.id}`, {
      payload: { name: 'Engineering' },
    });
    expect(categorySchema.parse(renamed.json())).toMatchObject({
      name: 'Engineering',
      slug: 'developpement',
    });
  });

  it('answers 409 when a name is taken, on create and on rename', async () => {
    await create('Music');
    const { id } = await create('Films');

    const responses = await Promise.all([
      send('POST', '/v1/categories', { payload: { name: 'Music' } }),
      send('POST', '/v1/categories', { payload: { name: 'music!' } }),
      send('PATCH', `/v1/categories/${id}`, { payload: { name: 'Music' } }),
    ]);

    for (const response of responses) {
      expect(response.statusCode).toBe(409);
      expect(apiErrorSchema.parse(response.json()).errorCode).toBe(ERROR_CODES.NAME_TAKEN);
    }
  });

  it('answers 404 for a category that does not exist', async () => {
    const responses = await Promise.all([
      send('PATCH', `/v1/categories/${MISSING_ID}`, { payload: { name: 'Ghost' } }),
      send('DELETE', `/v1/categories/${MISSING_ID}`),
    ]);

    expect(responses.map((response) => response.statusCode)).toEqual([404, 404]);
  });
});
