import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MailModule as NestMailModule } from '@nestjs/mail';

import { emailConfig, type EmailConfig } from '../../config/configs/email.config.js';
import { createMailModuleOptions } from './mail.options.js';
import { MailService } from './mail.service.js';

@Global()
@Module({
  imports: [
    NestMailModule.forRootAsync({
      imports: [ConfigModule.forFeature(emailConfig)],
      inject: [emailConfig.KEY],
      useFactory: (config: EmailConfig) => createMailModuleOptions(config),
    }),
  ],
  providers: [MailService],
  exports: [NestMailModule, MailService],
})
export class AppMailModule {}
