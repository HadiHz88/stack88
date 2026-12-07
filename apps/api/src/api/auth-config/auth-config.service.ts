import { Inject, Injectable } from '@nestjs/common';

import type { AuthConfig } from '@stack88/schemas';

import {
  betterAuthConfig,
  type BetterAuthConfig,
} from '../../config/configs/better-auth.config.js';

@Injectable()
export class AuthConfigService {
  constructor(@Inject(betterAuthConfig.KEY) private readonly config: BetterAuthConfig) {}

  current(): AuthConfig {
    return {
      methods: [...this.config.methods],
      emailVerification: this.config.emailVerification,
    };
  }
}
