import { Injectable, Logger } from '@nestjs/common';
import { OnOneInstance } from '@nestjs/locks';
import { OutboxDeadLetters } from '@nestjs/outbox';
import { Cron, CronExpression } from '@nestjs/schedule';

import { DEAD_LETTERS_KEPT_FOR_MS, PURGE_DEAD_LETTERS_JOB } from './outbox.constants.js';

@Injectable()
export class OutboxJob {
  private readonly logger = new Logger(OutboxJob.name);

  constructor(private readonly deadLetters: OutboxDeadLetters) {}

  @Cron(CronExpression.EVERY_DAY_AT_4AM, {
    name: PURGE_DEAD_LETTERS_JOB,
    timeZone: 'UTC',
    waitForCompletion: true,
  })
  @OnOneInstance({ key: PURGE_DEAD_LETTERS_JOB })
  async purgeDeadLetters(): Promise<void> {
    const failedBefore = new Date(Date.now() - DEAD_LETTERS_KEPT_FOR_MS);
    const count = await this.deadLetters.purge({ failedBefore });

    if (count > 0) {
      this.logger.log({ message: 'Purged old dead letters', count });
    }
  }
}
