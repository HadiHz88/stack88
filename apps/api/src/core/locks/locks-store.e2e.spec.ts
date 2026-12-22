import { getDrizzleToken } from '@nestjs/drizzle';
import { lockStoreContract } from '@nestjs/locks/testing';
import { sql } from 'drizzle-orm';
import { beforeAll, describe, expect, it } from 'vitest';

import type { DrizzleDb } from '../../database/database.types.js';
import { locks } from '../../database/schema/index.js';
import { createInMemoryTestApp } from '../../test/test-app.factory.js';
import type { TestApp } from '../../test/test-app.types.js';
import { LocksStoreService } from './locks-store.service.js';

describe('LocksStoreService (e2e)', () => {
  let api: TestApp;

  beforeAll(async () => {
    api = await createInMemoryTestApp();
    return api.close;
  });

  // The database's clock cannot be moved, so the locks are aged instead.
  const advanceTime = (ms: number) =>
    api.app
      .get<DrizzleDb>(getDrizzleToken())
      .update(locks)
      .set({ expiresAt: sql`${locks.expiresAt} - ${ms}::double precision * interval '1 ms'` });

  const cases = lockStoreContract(() => api.app.get(LocksStoreService), { advanceTime });

  it.each(cases)('$name', async ({ run }) => {
    await expect(run()).resolves.toBeUndefined();
  });
});
