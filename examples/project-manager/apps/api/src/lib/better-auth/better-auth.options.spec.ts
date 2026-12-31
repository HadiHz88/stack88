import { resolve } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import type { DrizzleDb } from '../../database/database.types.js';
import { relations } from '../../database/relations.js';
import { users } from '../../database/schema/index.js';
import { createAuth } from './better-auth.factory.js';

const WEB_ORIGIN = 'http://localhost:5174';

describe('better-auth on the database', () => {
  const logQuery = vi.fn<(query: string) => void>();
  let pglite: PGlite;
  let auth: ReturnType<typeof createAuth>;
  let db: DrizzleDb;

  const signUp = (email: string) =>
    auth.handler(
      new Request('http://localhost:3000/api/auth/sign-up/email', {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: WEB_ORIGIN },
        body: JSON.stringify({ name: 'Ada', email, password: 'a-secure-password' }),
      }),
    );

  beforeAll(async () => {
    pglite = new PGlite();
    const pgliteDb = drizzle({ client: pglite, relations, logger: { logQuery } });
    await migrate(pgliteDb, { migrationsFolder: resolve(import.meta.dirname, '../../../drizzle') });

    // PGlite stands in for node-postgres; the adapter only builds queries, which both run alike.
    db = pgliteDb as unknown as DrizzleDb;
    auth = createAuth({
      db,
      describeRoutes: false,
      secret: 'test-secret-with-at-least-32-characters-0000',
      baseURL: 'http://localhost:3000',
      trustedOrigins: [WEB_ORIGIN],
      methods: ['password'],
      emailVerification: 'off',
      socialProviders: {},
      passkey: { rpID: 'localhost', origins: [WEB_ORIGIN] },
    });
  }, 30_000);

  afterAll(async () => {
    await pglite.close();
  });

  it('reads a session and its user in one query', async () => {
    const response = await signUp('ada@example.com');
    const cookie = response.headers
      .getSetCookie()
      .map((value) => value.split(';')[0])
      .join('; ');
    logQuery.mockClear();

    const session = await auth.api.getSession({ headers: new Headers({ cookie }) });

    expect(session?.user.email).toBe('ada@example.com');
    expect(logQuery).toHaveBeenCalledOnce();
  });

  it('leaves no user behind when a sign-up fails halfway', async () => {
    await pglite.exec(`
      create function refuse() returns trigger as $$ begin raise exception 'refused'; end $$
        language plpgsql;
      create trigger refuse_account before insert on accounts
        for each row execute function refuse();
    `);

    const response = await signUp('lin@example.com');

    expect(response.status).toBe(500);
    expect(await db.$count(users, eq(users.email, 'lin@example.com'))).toBe(0);
  });
});
