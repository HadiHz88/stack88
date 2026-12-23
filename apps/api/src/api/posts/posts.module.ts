import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { appConfig } from '../../config/configs/app.config.js';
import { PostCoversController } from './covers/post-covers.controller.js';
import { PostCoversJob } from './covers/post-covers.job.js';
import { PostCoversService } from './covers/post-covers.service.js';
import { PostsListService } from './posts-list.service.js';
import { PostsController } from './posts.controller.js';
import { PostsJob } from './posts.job.js';
import { PostsService } from './posts.service.js';

@Module({
  imports: [ConfigModule.forFeature(appConfig)],
  controllers: [PostCoversController, PostsController],
  providers: [PostsService, PostsListService, PostsJob, PostCoversService, PostCoversJob],
})
export class PostsModule {}
