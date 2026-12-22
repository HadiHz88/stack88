import { Module } from '@nestjs/common';

import { PostsController } from './posts.controller.js';
import { PostsJob } from './posts.job.js';
import { PostsService } from './posts.service.js';

@Module({
  controllers: [PostsController],
  providers: [PostsService, PostsJob],
})
export class PostsModule {}
