import { Inject, Injectable } from '@nestjs/common';

import type { AuthConfig } from '@project-manager/schemas';

import {
  authMethodsConfig,
  type AuthMethodsConfig,
} from '../../config/configs/auth-methods.config.js';

@Injectable()
export class AuthConfigService {
  constructor(@Inject(authMethodsConfig.KEY) private readonly config: AuthMethodsConfig) {}

  current(): AuthConfig {
    return {
      methods: [...this.config.methods],
      socialProviders: [...this.config.socialProviders],
      emailVerification: this.config.emailVerification,
    };
  }
}
