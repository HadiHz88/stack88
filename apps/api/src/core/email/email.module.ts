import { Global, Module } from '@nestjs/common';
import { ConfigModule, type ConfigType } from '@nestjs/config';

import { emailConfig } from '../../config/email.config.js';
import { ResendService } from '../../lib/resend/resend.service.js';
import { EmailService } from './email.service.js';
import { LogEmailService } from './log-email.service.js';

function createEmailService(config: ConfigType<typeof emailConfig>): EmailService {
  if (config.provider === 'log') {
    return new LogEmailService();
  }

  // The environment schema already refuses this combination; the check is what
  // narrows the optional variables for the compiler.
  if (config.from === undefined || config.resend.apiKey === undefined) {
    throw new Error('EMAIL_PROVIDER is "resend" but EMAIL_FROM or RESEND_API_KEY is missing');
  }

  return new ResendService({ apiKey: config.resend.apiKey, from: config.from });
}

@Global()
@Module({
  imports: [ConfigModule.forFeature(emailConfig)],
  providers: [
    {
      provide: EmailService,
      inject: [emailConfig.KEY],
      useFactory: createEmailService,
    },
  ],
  exports: [EmailService],
})
export class EmailModule {}
