import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { authMethodsConfig } from '../../config/configs/auth-methods.config.js';
import { AuthConfigController } from './auth-config.controller.js';
import { AuthConfigService } from './auth-config.service.js';

@Module({
  imports: [ConfigModule.forFeature(authMethodsConfig)],
  controllers: [AuthConfigController],
  providers: [AuthConfigService],
})
export class AuthConfigModule {}
