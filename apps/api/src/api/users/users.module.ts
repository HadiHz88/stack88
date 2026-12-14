import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { appConfig } from '../../config/configs/app.config.js';
import { AppAuthModule } from '../../core/auth/auth.module.js';
import { UserImagesService } from './user-images.service.js';
import { UsersAdminController } from './users-admin.controller.js';
import { UsersAdminService } from './users-admin.service.js';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

@Module({
  imports: [AppAuthModule, ConfigModule.forFeature(appConfig)],
  controllers: [UsersAdminController, UsersController],
  providers: [UsersService, UsersAdminService, UserImagesService],
})
export class UsersModule {}
