import { CacheService } from './cache.service.js';

type Entry = {
  value: unknown;
  expiresAt: number | undefined;
};

// Expiry is lazy, so entries nobody reads again would otherwise accumulate for
// the life of the process. Sweeping once the map crosses this stays cheap.
const SWEEP_THRESHOLD = 1024;

export class MemoryCacheService extends CacheService {
  private readonly entries = new Map<string, Entry>();

  async get<T>(key: string): Promise<T | undefined> {
    return this.read<T>(key);
  }

  async set<T>(key: string, value: T, ttlInSeconds?: number): Promise<void> {
    if (this.entries.size >= SWEEP_THRESHOLD) {
      this.sweep();
    }

    this.entries.set(key, {
      value,
      expiresAt: ttlInSeconds === undefined ? undefined : Date.now() + ttlInSeconds * 1000,
    });
  }

  async delete(key: string): Promise<void> {
    this.entries.delete(key);
  }

  // Nothing awaits between the read and the delete, so this is atomic on a
  // single event loop in a way the Redis provider has to ask Redis for.
  async getAndDelete<T>(key: string): Promise<T | undefined> {
    const value = this.read<T>(key);

    this.entries.delete(key);

    return value;
  }

  async increment(key: string, ttlInSeconds: number): Promise<number> {
    const current = this.read<number>(key) ?? 0;
    const next = current + 1;

    this.entries.set(key, {
      value: next,
      expiresAt: this.entries.get(key)?.expiresAt ?? Date.now() + ttlInSeconds * 1000,
    });

    return next;
  }

  private read<T>(key: string): T | undefined {
    const entry = this.entries.get(key);

    if (entry === undefined) {
      return undefined;
    }

    if (entry.expiresAt !== undefined && entry.expiresAt <= Date.now()) {
      this.entries.delete(key);

      return undefined;
    }

    return entry.value as T;
  }

  private sweep(): void {
    const now = Date.now();

    for (const [key, entry] of this.entries) {
      if (entry.expiresAt !== undefined && entry.expiresAt <= now) {
        this.entries.delete(key);
      }
    }
  }
}
