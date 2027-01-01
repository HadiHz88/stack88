import { LogMailTransport, ResendTransport, type MailModuleOptions } from '@nestjs/mail';

import type { EmailConfig } from '../../config/configs/email.config.js';
import { DEFAULT_MAIL_FROM, RESEND_TIMEOUT } from './mail.constants.js';

export function createMailModuleOptions(config: EmailConfig): MailModuleOptions {
  return {
    from: config.from ?? DEFAULT_MAIL_FROM,
    transport: config.resendApiKey
      ? new ResendTransport({ apiKey: config.resendApiKey, timeout: RESEND_TIMEOUT })
      : new LogMailTransport(),
  };
}
