import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { appConfig } from '../../config/configs/app.config.js';
import { AppAuthModule } from '../../core/auth/auth.module.js';
import { UsersAdminController } from './admin/users-admin.controller.js';
import { UsersAdminService } from './admin/users-admin.service.js';
import { UserImagesController } from './images/user-images.controller.js';
import { UserImagesJob } from './images/user-images.job.js';
import { UserImagesService } from './images/user-images.service.js';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

@Module({
  imports: [AppAuthModule, ConfigModule.forFeature(appConfig)],
  controllers: [UsersAdminController, UsersController, UserImagesController],
  providers: [UsersService, UsersAdminService, UserImagesService, UserImagesJob],
})
export class UsersModule {}
