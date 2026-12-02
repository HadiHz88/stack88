export abstract class CacheHealthProbe {
  abstract readonly isRedisConfigured: boolean;
  abstract ping(): Promise<void>;
}
