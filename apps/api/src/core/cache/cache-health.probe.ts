export abstract class CacheHealthProbe {
  abstract readonly isRedisConfigured: boolean;
  abstract ping(timeoutMs: number): Promise<void>;
}
