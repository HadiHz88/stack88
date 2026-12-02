import { createKeyv } from '@keyv/redis';
import { CacheModule as NestCacheModule } from '@nestjs/cache-manager';
import { Global, Injectable, Logger, Module } from '@nestjs/common';
import Keyv from 'keyv';

import { describeError, RedisConnection } from '../../lib/redis/redis.connection.js';
import { CacheHealthProbe } from './cache-health.probe.js';

const DEFAULT_TTL_MS = 60_000;
const logger = new Logger('Cache');

@Injectable()
class RedisCacheHealthProbe extends CacheHealthProbe {
  constructor(private readonly redis: RedisConnection) {
    super();
  }

  get isRedisConfigured(): boolean {
    return this.redis.client !== null;
  }

  async ping(timeoutMs: number): Promise<void> {
    if (!this.redis.client) {
      return;
    }

    await this.redis.client.withAbortSignal(AbortSignal.timeout(timeoutMs)).ping();
  }
}

@Global()
@Module({
  imports: [
    NestCacheModule.registerAsync({
      inject: [RedisConnection],
      useFactory: (redis: RedisConnection) => {
        const store = redis.client
          ? createKeyv(redis.client, {
              namespace: 'cache',
              throwOnConnectError: false,
              throwOnErrors: false,
            })
          : new Keyv();

        store.on('error', (error: unknown) => {
          logger.debug(`Cache store failed: ${describeError(error)}`);
        });

        return { stores: [store], ttl: DEFAULT_TTL_MS };
      },
    }),
  ],
  providers: [{ provide: CacheHealthProbe, useClass: RedisCacheHealthProbe }],
  exports: [NestCacheModule, CacheHealthProbe],
})
export class AppCacheModule {}
