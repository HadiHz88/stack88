export abstract class CacheService {
  abstract get<T>(key: string): Promise<T | undefined>;

  abstract set<T>(key: string, value: T, ttlInSeconds?: number): Promise<void>;

  abstract delete(key: string): Promise<void>;

  abstract getAndDelete<T>(key: string): Promise<T | undefined>;

  /**
   * Adds one to the counter at `key` and returns the new value. The TTL applies
   * only when the counter is created, so a window ends a fixed time after it
   * opened rather than sliding with every hit.
   */
  abstract increment(key: string, ttlInSeconds: number): Promise<number>;
}
