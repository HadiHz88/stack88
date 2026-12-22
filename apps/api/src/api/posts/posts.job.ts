import { Injectable, Logger } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { Cron, CronExpression } from '@nestjs/schedule';
import { and, eq, lte } from 'drizzle-orm';

import { POST_DRAFT, POST_PUBLISHED } from '@stack88/schemas';

import type { DrizzleDb } from '../../database/database.types.js';
import { posts } from '../../database/schema/posts.js';
import { PUBLISH_DUE_POSTS_JOB } from './posts.constants.js';

@Injectable()
export class PostsJob {
  private readonly logger = new Logger(PostsJob.name);

  constructor(@InjectDrizzle() private readonly db: DrizzleDb) {}

  // Every instance runs this, and one statement makes that safe: a post another instance has just
  // published, or its author has just moved, no longer matches.
  @Cron(CronExpression.EVERY_MINUTE, { name: PUBLISH_DUE_POSTS_JOB, waitForCompletion: true })
  async publishDue(): Promise<void> {
    const published = await this.db
      .update(posts)
      .set({ status: POST_PUBLISHED, publishAt: null })
      .where(and(eq(posts.status, POST_DRAFT), lte(posts.publishAt, new Date())))
      .returning({ id: posts.id });

    if (published.length > 0) {
      this.logger.log({ message: 'Published scheduled posts', count: published.length });
    }
  }
}
