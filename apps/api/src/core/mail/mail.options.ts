import { LogMailTransport, ResendTransport, type MailModuleOptions } from '@nestjs/mail';

import type { EmailConfig } from '../../config/configs/email.config.js';
import { DEFAULT_MAIL_FROM, RESEND_TIMEOUT } from './mail.constants.js';

export function createMailModuleOptions(config: EmailConfig): MailModuleOptions {
  if (config.provider === 'resend') {
    if (!config.resend.apiKey) {
      throw new Error('Missing required Resend API key configuration');
    }

    return {
      from: config.from ?? DEFAULT_MAIL_FROM,
      transport: new ResendTransport({
        apiKey: config.resend.apiKey,
        timeout: RESEND_TIMEOUT,
      }),
    };
  }

  return {
    from: config.from ?? DEFAULT_MAIL_FROM,
    transport: new LogMailTransport(),
  };
}
