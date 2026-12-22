import { Inject, Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { Mailer, MailError } from '@nestjs/mail';
import {
  NonRetryableMessageError,
  OnOutboxMessage,
  Outbox,
  type OutboxHandlerContext,
} from '@nestjs/outbox';

import { emailConfig, type EmailConfig } from '../../config/configs/email.config.js';
import type { DrizzleDb } from '../../database/database.types.js';
import { queuedMailSchema } from './mail-outbox.schema.js';
import { mailKey, openMail, sealMail } from './mail-outbox.utils.js';
import { MAIL_TOPIC } from './mail.constants.js';
import type { QueuedMail } from './mail.types.js';

@Injectable()
export class MailOutboxService {
  private readonly key: Buffer;

  constructor(
    @InjectDrizzle() private readonly db: DrizzleDb,
    private readonly outbox: Outbox,
    private readonly mailer: Mailer,
    @Inject(emailConfig.KEY) config: EmailConfig,
  ) {
    this.key = mailKey(config.outboxSecret);
  }

  // Sealed because mails carry sign-in codes and links, which the auth tables only keep hashed.
  async queue(mail: QueuedMail): Promise<void> {
    const payload = sealMail(JSON.stringify(mail), this.key);

    await this.db.transaction(async (tx) => {
      await this.outbox.add(tx, { topic: MAIL_TOPIC, payload });
    });
    this.outbox.notify();
  }

  // No inbox: a redelivery carries the same idempotency key, and Resend refuses one it delivered.
  @OnOutboxMessage(MAIL_TOPIC, { consumer: 'mailer', inbox: false })
  async deliver(sealed: string, { message, signal }: OutboxHandlerContext): Promise<void> {
    const { expiresAt, ...mail } = this.open(sealed);

    if (Date.now() >= Date.parse(expiresAt)) {
      throw new NonRetryableMessageError(
        'The code or link in this mail expired before it was sent',
      );
    }

    try {
      // The outbox retries, and unlike the mailer it still does after a restart.
      await this.mailer.send({ ...mail, retry: false, signal, idempotencyKey: message.id });
    } catch (error) {
      throw error instanceof MailError && error.permanent
        ? new NonRetryableMessageError(error.message, { cause: error })
        : error;
    }
  }

  private open(sealed: string): QueuedMail {
    try {
      return queuedMailSchema.parse(JSON.parse(openMail(sealed, this.key)));
    } catch (error) {
      throw new NonRetryableMessageError('This mail was sealed with another BETTER_AUTH_SECRET', {
        cause: error,
      });
    }
  }
}
