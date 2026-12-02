import { createClient, type RedisClientType } from '@keyv/redis';
import {
  Inject,
  Injectable,
  Logger,
  type OnApplicationShutdown,
  type OnModuleInit,
} from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';

import { cacheConfig } from '../../config/cache.config.js';

const CONNECT_TIMEOUT_MS = 5_000;
const RECONNECT_STEP_MS = 250;
const RECONNECT_MAX_DELAY_MS = 5_000;

export type RedisClient = RedisClientType;

@Injectable()
export class RedisConnection implements OnModuleInit, OnApplicationShutdown {
  private readonly logger = new Logger('Redis');
  private down = false;
  readonly client: RedisClient | null;

  constructor(@Inject(cacheConfig.KEY) config: ConfigType<typeof cacheConfig>) {
    this.client =
      config.provider === 'redis' && config.redis.url ? this.open(config.redis.url) : null;
  }

  onModuleInit(): void {
    // Do not block bootstrap if Redis is temporarily down; reconnect runs in the background.
    this.client?.connect().catch((error: unknown) => {
      this.logger.warn(`Initial Redis connection failed: ${describeError(error)}`);
    });
  }

  async onApplicationShutdown(): Promise<void> {
    if (this.client?.isOpen) {
      await this.client.close();
    }
  }

  private open(url: string): RedisClient {
    const client: RedisClient = createClient({
      url,
      disableOfflineQueue: true,
      socket: {
        connectTimeout: CONNECT_TIMEOUT_MS,
        reconnectStrategy: (retries) =>
          Math.min(retries * RECONNECT_STEP_MS, RECONNECT_MAX_DELAY_MS),
      },
    });

    client.on('error', (error: unknown) => {
      if (this.down) return;
      this.down = true;
      this.logger.warn(`Redis is unreachable: ${describeError(error)}`);
    });

    client.on('ready', () => {
      if (!this.down) return;
      this.down = false;
      this.logger.log('Redis connection restored');
    });

    return client;
  }
}

export function describeError(error: unknown): string {
  if (error instanceof Error) {
    return error.name;
  }

  return 'UnknownError';
}
