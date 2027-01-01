import { Controller } from '@nestjs/common';

import { authContract } from '@project-manager/contracts';

import { AllowAnonymous } from '../../core/auth/auth.decorators.js';
import { Endpoint } from '../../core/http/endpoint.decorators.js';
import { AuthConfigService } from './auth-config.service.js';

@Controller()
@AllowAnonymous()
export class AuthConfigController {
  constructor(private readonly authConfigService: AuthConfigService) {}

  @Endpoint(authContract.config, {
    summary: 'The sign-in methods this deployment offers',
    response:
      'Methods from AUTH_METHODS, the social providers with keys, and AUTH_EMAIL_VERIFICATION.',
  })
  config() {
    return this.authConfigService.current();
  }
}
