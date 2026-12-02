import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DrizzleModule } from '@nestjs/drizzle';

import { databaseConfig, type DatabaseConfig } from '../config/configs/database.config.js';
import { createDrizzleDb } from './drizzle.factory.js';

@Global()
@Module({
  imports: [
    DrizzleModule.forRootAsync({
      imports: [ConfigModule.forFeature(databaseConfig)],
      inject: [databaseConfig.KEY],
      useFactory: (config: DatabaseConfig) => ({
        db: createDrizzleDb(config),
      }),
    }),
  ],
  exports: [DrizzleModule],
})
export class DatabaseModule {}
