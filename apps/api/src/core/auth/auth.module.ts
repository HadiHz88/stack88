import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { getDrizzleToken } from '@nestjs/drizzle';
import { AuthModule } from '@thallesp/nestjs-better-auth';

import {
  betterAuthConfig,
  type BetterAuthConfig,
} from '../../config/configs/better-auth.config.js';
import type { DrizzleDb } from '../../database/database.types.js';
import { createAuth } from '../../lib/better-auth/better-auth.factory.js';
import { CacheKvService } from '../cache/cache-kv.service.js';
import { MailService } from '../mail/mail.service.js';
import { AuthBackgroundTasksModule } from './auth-background-tasks.module.js';
import { AuthBackgroundTasksService } from './auth-background-tasks.service.js';
import { isJsonRequest } from './auth-body-parser.utils.js';
import { forwardClientIp } from './auth-client-ip.utils.js';
import { createAuthSecondaryStorage } from './auth-secondary-storage.factory.js';
import { AuthSessionsService } from './auth-sessions.service.js';
import { JSON_BODY_LIMIT } from './auth.constants.js';

@Module({
  imports: [
    AuthModule.forRootAsync({
      imports: [ConfigModule.forFeature(betterAuthConfig), AuthBackgroundTasksModule],
      inject: [
        getDrizzleToken(),
        CacheKvService,
        MailService,
        AuthBackgroundTasksService,
        betterAuthConfig.KEY,
      ],
      // oxlint-disable-next-line max-params -- Nest hands each injected provider over as an argument.
      useFactory: (
        db: DrizzleDb,
        kv: CacheKvService,
        mail: MailService,
        tasks: AuthBackgroundTasksService,
        config: BetterAuthConfig,
      ) => ({
        auth: createAuth({
          db,
          secondaryStorage: kv.isRedisEnabled ? createAuthSecondaryStorage(kv) : undefined,
          mail,
          runInBackground: (task) => {
            tasks.run(task);
          },
          secret: config.secret,
          baseURL: config.baseURL,
          trustedOrigins: config.trustedOrigins,
          methods: config.methods,
          emailVerification: config.emailVerification,
          passkey: config.passkey,
          describeRoutes: config.describeRoutes,
        }),
        disableTrustedOriginsCors: true,
        middleware: forwardClientIp,
        bodyParser: {
          json: { limit: JSON_BODY_LIMIT, type: isJsonRequest },
          urlencoded: { enabled: false },
        },
      }),
    }),
  ],
  providers: [AuthSessionsService],
  exports: [AuthModule, AuthSessionsService],
})
export class AppAuthModule {}
