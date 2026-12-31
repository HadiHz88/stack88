import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { I18nModule as NestI18nModule } from '@nestjs/i18n';

import { appConfig, type AppConfig } from '../../config/configs/app.config.js';
import { createI18nOptions } from './i18n.options.js';

@Global()
@Module({
  imports: [
    NestI18nModule.forRootAsync({
      imports: [ConfigModule.forFeature(appConfig)],
      inject: [appConfig.KEY],
      useFactory: (config: AppConfig) => createI18nOptions(config.isProduction),
    }),
  ],
  exports: [NestI18nModule],
})
export class AppI18nModule {}
