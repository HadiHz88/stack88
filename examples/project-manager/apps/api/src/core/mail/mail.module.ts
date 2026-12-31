import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MailModule as NestMailModule } from '@nestjs/mail';

import { emailConfig, type EmailConfig } from '../../config/configs/email.config.js';
import { MailOutboxService } from './mail-outbox.service.js';
import { createMailModuleOptions } from './mail.options.js';
import { MailService } from './mail.service.js';

@Global()
@Module({
  imports: [
    ConfigModule.forFeature(emailConfig),
    NestMailModule.forRootAsync({
      imports: [ConfigModule.forFeature(emailConfig)],
      inject: [emailConfig.KEY],
      useFactory: (config: EmailConfig) => createMailModuleOptions(config),
    }),
  ],
  providers: [MailService, MailOutboxService],
  exports: [NestMailModule, MailService],
})
export class AppMailModule {}
