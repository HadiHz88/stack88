import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { LocksStorage, type LockAcquireResult, type LockStore } from '@nestjs/locks';
import { and, eq, gt, lte, sql, type SQL } from 'drizzle-orm';

import type { DrizzleDb } from '../../database/database.types.js';
import { locks } from '../../database/schema/index.js';
import { fromNow } from './locks-store.utils.js';

@Injectable()
export class LocksStoreService implements LockStore {
  constructor(
    @InjectDrizzle() private readonly db: DrizzleDb,
    storage: LocksStorage,
  ) {
    storage.registerSource(this);
  }

  // One statement: a read followed by a write would let two instances take the same lock.
  async acquire(key: string, owner: string, ttl: number): Promise<LockAcquireResult> {
    const [taken] = await this.db
      .insert(locks)
      .values({ key, owner, fencingToken: 1, expiresAt: fromNow(ttl) })
      .onConflictDoUpdate({
        target: locks.key,
        set: { owner, fencingToken: sql`${locks.fencingToken} + 1`, expiresAt: fromNow(ttl) },
        setWhere: lte(locks.expiresAt, fromNow(0)),
      })
      .returning({ fencingToken: locks.fencingToken });

    return taken === undefined ? { acquired: false } : { acquired: true, ...taken };
  }

  renew(key: string, owner: string, ttl: number): Promise<boolean> {
    return this.expireHeld(key, owner, fromNow(ttl));
  }

  release(key: string, owner: string): Promise<boolean> {
    return this.expireHeld(key, owner, fromNow(0));
  }

  private async expireHeld(key: string, owner: string, expiresAt: SQL): Promise<boolean> {
    const rows = await this.db
      .update(locks)
      .set({ expiresAt })
      .where(and(eq(locks.key, key), eq(locks.owner, owner), gt(locks.expiresAt, fromNow(0))))
      .returning({ key: locks.key });

    return rows.length > 0;
  }
}
