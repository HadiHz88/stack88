import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation } from '@nestjs/swagger';

import { authContract } from '@stack88/contracts';
import type { AuthConfig } from '@stack88/schemas';

import { AllowAnonymous } from '../../core/auth/auth.decorators.js';
import { AuthConfigService } from './auth-config.service.js';

@Controller('auth')
@AllowAnonymous()
export class AuthConfigController {
  constructor(private readonly authConfigService: AuthConfigService) {}

  @Get('config')
  @ApiOperation({ summary: 'The sign-in methods this deployment offers' })
  @ApiOkResponse({
    description: 'Methods from AUTH_METHODS and the AUTH_EMAIL_VERIFICATION mode.',
    standardSchema: authContract.config.response,
  })
  config(): AuthConfig {
    return this.authConfigService.current();
  }
}
