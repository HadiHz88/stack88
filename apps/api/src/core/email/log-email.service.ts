import { Logger } from '@nestjs/common';

import { EmailService } from './email.service.js';
import type { EmailMessage } from './email.types.js';

export class LogEmailService extends EmailService {
  private readonly logger = new Logger(LogEmailService.name);

  send({ to, subject, html, text }: EmailMessage): Promise<void> {
    this.logger.log(`To: ${to}\nSubject: ${subject}\n\n${text ?? html}`);

    return Promise.resolve();
  }
}
