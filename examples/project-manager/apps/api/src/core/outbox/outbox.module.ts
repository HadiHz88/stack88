import { Global, Module } from '@nestjs/common';
import { getDrizzleToken } from '@nestjs/drizzle';
import { OutboxModule, OutboxStorage } from '@nestjs/outbox';
import { fromDrizzle, PostgresOutboxStore } from '@nestjs/outbox/postgres';

import type { DrizzleDb } from '../../database/database.types.js';
import { OutboxJob } from './outbox.job.js';

@Global()
@Module({
  imports: [OutboxModule.forRoot()],
  providers: [
    {
      provide: PostgresOutboxStore,
      inject: [getDrizzleToken(), OutboxStorage],
      useFactory: (db: DrizzleDb, storage: OutboxStorage) =>
        new PostgresOutboxStore({ executor: fromDrizzle(db) }, storage),
    },
    OutboxJob,
  ],
  exports: [OutboxModule],
})
export class AppOutboxModule {}
