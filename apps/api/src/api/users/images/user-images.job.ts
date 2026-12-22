import { Injectable, Logger } from '@nestjs/common';
import { OnOneInstance } from '@nestjs/locks';
import { Cron, CronExpression } from '@nestjs/schedule';

import { IMAGE_UNUSED_AFTER_MS } from '../../../core/storage/image-uploads.constants.js';
import { DELETE_UNUSED_USER_IMAGES_JOB } from './user-images.constants.js';
import { UserImagesService } from './user-images.service.js';

@Injectable()
export class UserImagesJob {
  private readonly logger = new Logger(UserImagesJob.name);

  constructor(private readonly userImages: UserImagesService) {}

  @Cron(CronExpression.EVERY_DAY_AT_3AM, {
    name: DELETE_UNUSED_USER_IMAGES_JOB,
    timeZone: 'UTC',
    waitForCompletion: true,
  })
  @OnOneInstance({ key: DELETE_UNUSED_USER_IMAGES_JOB })
  async deleteUnused(): Promise<void> {
    const uploadedBefore = new Date(Date.now() - IMAGE_UNUSED_AFTER_MS);
    const count = await this.userImages.deleteUnused(uploadedBefore);

    if (count > 0) {
      this.logger.log({ message: 'Deleted unused profile images', count });
    }
  }
}
