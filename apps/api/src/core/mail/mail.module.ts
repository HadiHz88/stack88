import { Global, Module } from '@nestjs/common';
import { ConfigModule, type ConfigType } from '@nestjs/config';
import { LogMailTransport, MailModule as NestMailModule, ResendTransport } from '@nestjs/mail';

import { emailConfig } from '../../config/configs/email.config.js';
import { MailComposer } from './mail.composer.js';

const DEFAULT_FROM = 'noreply@localhost';
const RESEND_TIMEOUT = '10s';

@Global()
@Module({
  imports: [
    ConfigModule.forFeature(emailConfig),
    NestMailModule.forRootAsync({
      imports: [ConfigModule.forFeature(emailConfig)],
      inject: [emailConfig.KEY],
      useFactory: (config: ConfigType<typeof emailConfig>) => ({
        from: config.from ?? DEFAULT_FROM,
        transport:
          config.provider === 'resend'
            ? new ResendTransport({
                apiKey: config.resend.apiKey ?? '',
                timeout: RESEND_TIMEOUT,
              })
            : new LogMailTransport(),
      }),
    }),
  ],
  providers: [MailComposer],
  exports: [NestMailModule, MailComposer],
})
export class AppMailModule {}
