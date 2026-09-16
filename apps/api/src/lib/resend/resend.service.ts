import { Logger } from '@nestjs/common';
import { Resend } from 'resend';

import { EmailService } from '../../core/email/email.service.js';
import type { EmailMessage } from '../../core/email/email.types.js';

export type ResendOptions = {
  apiKey: string;
  from: string;
};

export class ResendService extends EmailService {
  private readonly logger = new Logger(ResendService.name);

  private readonly client: Resend;

  constructor(private readonly options: ResendOptions) {
    super();

    this.client = new Resend(this.options.apiKey);
  }

  async send({ to, subject, html, text }: EmailMessage): Promise<void> {
    const { data, error } = await this.client.emails.send({
      from: this.options.from,
      to,
      subject,
      html,
      text,
    });

    if (error) {
      throw new Error(`Resend rejected the email (${error.name}): ${error.message}`);
    }

    this.logger.debug(`Sent email ${data?.id ?? '(no id)'} to ${to}`);
  }
}
