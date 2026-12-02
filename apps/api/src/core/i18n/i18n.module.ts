import { Global, Module } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { I18nModule as NestI18nModule } from '@nestjs/i18n';

import { appConfig } from '../../config/configs/app.config.js';
import { createI18nOptions } from './i18n.catalogs.js';

@Global()
@Module({
  imports: [
    NestI18nModule.forRootAsync({
      inject: [appConfig.KEY],
      useFactory: (config: ConfigType<typeof appConfig>) => createI18nOptions(config.isProduction),
    }),
  ],
  exports: [NestI18nModule],
})
export class AppI18nModule {}
