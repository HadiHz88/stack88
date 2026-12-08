import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { betterAuthConfig } from '../../config/configs/better-auth.config.js';
import { AppAuthModule } from '../../core/auth/auth.module.js';
import { UserImagesService } from './user-images.service.js';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

@Module({
  imports: [AppAuthModule, ConfigModule.forFeature(betterAuthConfig)],
  controllers: [UsersController],
  providers: [UsersService, UserImagesService],
})
export class UsersModule {}
