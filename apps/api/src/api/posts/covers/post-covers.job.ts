import { Injectable, Logger } from '@nestjs/common';
import { OnOneInstance } from '@nestjs/locks';
import { Cron, CronExpression } from '@nestjs/schedule';

import { IMAGE_UNUSED_AFTER_MS } from '../../../core/storage/image-uploads.constants.js';
import { DELETE_UNUSED_POST_COVERS_JOB } from './post-covers.constants.js';
import { PostCoversService } from './post-covers.service.js';

@Injectable()
export class PostCoversJob {
  private readonly logger = new Logger(PostCoversJob.name);

  constructor(private readonly covers: PostCoversService) {}

  @Cron(CronExpression.EVERY_DAY_AT_3AM, {
    name: DELETE_UNUSED_POST_COVERS_JOB,
    timeZone: 'UTC',
    waitForCompletion: true,
  })
  @OnOneInstance({ key: DELETE_UNUSED_POST_COVERS_JOB })
  async deleteUnused(): Promise<void> {
    const uploadedBefore = new Date(Date.now() - IMAGE_UNUSED_AFTER_MS);
    const count = await this.covers.deleteUnused(uploadedBefore);

    if (count > 0) {
      this.logger.log({ message: 'Deleted unused post covers', count });
    }
  }
}
