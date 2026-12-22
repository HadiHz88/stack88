import { PGlite } from '@electric-sql/pglite';
import { getDrizzleToken } from '@nestjs/drizzle';
import { OUTBOX_MODULE_OPTIONS, OutboxRelay } from '@nestjs/outbox';
import type { NestNodeApplication } from '@nestjs/platform-node';
import { SchedulerRegistry } from '@nestjs/schedule';
import { InMemoryDisk, StorageDisk } from '@nestjs/storage';
import { Test } from '@nestjs/testing';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';

import { AppModule } from '../app.module.js';
import { configureApp, createHttpAdapter } from '../app.setup.js';
import { AuthBackgroundTasksService } from '../core/auth/auth-background-tasks.service.js';
import { relations } from '../database/relations.js';
import type { TestApp, TestAppOptions } from './test-app.types.js';
import {
  IN_MEMORY_BUCKET_URL,
  IN_MEMORY_SIGNING_KEY,
  MIGRATIONS_FOLDER,
} from './test.constants.js';

export async function createTestApp({
  controllers = [],
  override = (builder) => builder,
}: TestAppOptions = {}): Promise<TestApp> {
  const moduleRef = await override(
    Test.createTestingModule({ imports: [AppModule], controllers })
      // `settle()` sends what is queued, so a test decides when.
      .overrideProvider(OUTBOX_MODULE_OPTIONS)
      .useValue({ relay: { enabled: false } }),
  ).compile();

  const adapter = createHttpAdapter();
  const app = moduleRef.createNestApplication<NestNodeApplication>(adapter, {
    // As in main.ts: @thallesp/nestjs-better-auth re-enables JSON parsing outside `/api/auth/*`.
    bodyParser: false,
    logger: false,
  });
  await configureApp(app);
  await app.init();

  // A test runs a job by hand with `fireOnTick()`; on the clock, one could start mid-test.
  for (const job of app.get(SchedulerRegistry).getCronJobs().values()) {
    void job.stop();
  }

  const tasks = app.get(AuthBackgroundTasksService);
  const relay = app.get(OutboxRelay);
  const settle = async () => {
    await tasks.settled();
    await relay.runOnce();
  };

  return { app, adapter, close: () => app.close(), settle };
}

// The whole app with no service running: PGlite for Postgres, the memory cache, and a bucket in
// memory whose presigned URLs point where RustFS would answer.
export async function createInMemoryTestApp({
  controllers,
  override = (builder) => builder,
}: TestAppOptions = {}): Promise<TestApp> {
  const pglite = new PGlite();
  const db = drizzle({ client: pglite, relations });
  await migrate(db, { migrationsFolder: MIGRATIONS_FOLDER });
  const storage = new InMemoryDisk({
    signedUrls: { baseUrl: IN_MEMORY_BUCKET_URL, keys: [IN_MEMORY_SIGNING_KEY] },
  });

  const testApp = await createTestApp({
    controllers,
    override: (builder) =>
      override(
        builder
          .overrideProvider(getDrizzleToken())
          .useValue(db)
          .overrideProvider(StorageDisk)
          .useValue(storage),
      ),
  });

  return {
    ...testApp,
    close: async () => {
      await testApp.close();
      await pglite.close();
    },
  };
}
