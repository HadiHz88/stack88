import { Global, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';

import { BetterAuthModule } from '../../lib/better-auth/better-auth.module.js';
import { AuthGuard } from './auth.guard.js';

@Global()
@Module({
  imports: [BetterAuthModule],
  providers: [
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
  ],
})
export class CoreAuthModule {}
