import { Global, Module } from '@nestjs/common';
import { ConfigModule, type ConfigType } from '@nestjs/config';
import { DrizzleModule } from '@nestjs/drizzle';

import { databaseConfig } from '../config/configs/database.config.js';
import { createDrizzleDb } from './drizzle.factory.js';

@Global()
@Module({
  imports: [
    ConfigModule.forFeature(databaseConfig),
    DrizzleModule.forRootAsync({
      imports: [ConfigModule.forFeature(databaseConfig)],
      inject: [databaseConfig.KEY],
      useFactory: (config: ConfigType<typeof databaseConfig>) => ({
        db: createDrizzleDb(config),
      }),
    }),
  ],
  exports: [DrizzleModule],
})
export class DatabaseModule {}
