import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { betterAuthConfig } from '../../config/configs/better-auth.config.js';
import { AuthConfigController } from './auth-config.controller.js';
import { AuthConfigService } from './auth-config.service.js';

@Module({
  imports: [ConfigModule.forFeature(betterAuthConfig)],
  controllers: [AuthConfigController],
  providers: [AuthConfigService],
})
export class AuthConfigModule {}
