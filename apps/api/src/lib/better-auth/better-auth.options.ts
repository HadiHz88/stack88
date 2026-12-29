import { drizzleAdapter } from '@better-auth/drizzle-adapter/relations-v2';
import { expo } from '@better-auth/expo';
import { passkey } from '@better-auth/passkey';

// The passkey endpoints return WebAuthn types; without this import declaration emit cannot name them.
import type {} from '@simplewebauthn/server';

import type { BetterAuthOptions } from 'better-auth';
import { admin, bearer, openAPI } from 'better-auth/plugins';

import * as schema from '../../database/schema/index.js';
import { buildBreachedPasswordsPlugin } from './better-auth-breached-passwords.options.js';
import { buildEmailOtpPlugin, buildMagicLinkPlugin } from './better-auth-plugins.options.js';
import { buildSocialProviders, refuseUnverifiedSocialEmail } from './better-auth-social.options.js';
import { buildTwoFactorPlugin } from './better-auth-two-factor.options.js';
import {
  AUTH_APP_NAME,
  AUTH_APPLE_ORIGIN,
  AUTH_BASE_PATH,
  AUTH_CLIENT_IP_HEADER,
  AUTH_RESET_PASSWORD_EXPIRES_IN_MINUTES,
  AUTH_RESET_PASSWORD_EXPIRES_IN_SECONDS,
} from './better-auth.constants.js';
import type { BetterAuthFactoryOptions } from './better-auth.types.js';
import {
  disabledAuthPaths,
  requestLocale,
  userRecordPaths,
  withNewUserName,
} from './better-auth.utils.js';

function buildEmailAuthOptions({ mail, methods, emailVerification }: BetterAuthFactoryOptions) {
  return {
    emailAndPassword: {
      enabled: methods.includes('password'),
      requireEmailVerification: emailVerification === 'required',
      revokeSessionsOnPasswordReset: true,
      resetPasswordTokenExpiresIn: AUTH_RESET_PASSWORD_EXPIRES_IN_SECONDS,
      sendResetPassword: async (
        { user, url }: { user: { email: string; name: string }; url: string },
        request?: Request,
      ) => {
        await mail?.sendResetPassword({
          to: user.email,
          name: user.name,
          url,
          expiresInMinutes: AUTH_RESET_PASSWORD_EXPIRES_IN_MINUTES,
          locale: requestLocale(request),
        });
      },
    },
    // emailOTP replaces the link with a code (`overrideDefaultEmailVerification`), which also
    // works in the desktop and mobile apps, where a link would open the browser instead.
    emailVerification: {
      sendOnSignUp: emailVerification !== 'off',
      sendOnSignIn: emailVerification === 'required',
      autoSignInAfterVerification: true,
    },
  };
}

export function buildBetterAuthOptions(options: BetterAuthFactoryOptions) {
  const adminPlugin = admin();

  return {
    appName: AUTH_APP_NAME,
    basePath: AUTH_BASE_PATH,
    secret: options.secret,
    baseURL: options.baseURL,
    trustedOrigins: [
      ...options.trustedOrigins,
      ...(options.socialProviders.apple ? [AUTH_APPLE_ORIGIN] : []),
    ],
    database: drizzleAdapter(options.db, {
      provider: 'pg',
      usePlural: true,
      schema,
      transaction: true,
    }),
    disabledPaths: [...disabledAuthPaths(options.methods), ...userRecordPaths(adminPlugin)],
    ...buildEmailAuthOptions(options),
    socialProviders: buildSocialProviders(options),
    account: { encryptOAuthTokens: true },
    user: { validateUserInfo: refuseUnverifiedSocialEmail },
    ...(options.secondaryStorage ? { secondaryStorage: options.secondaryStorage } : {}),
    // Keep Postgres as the source of truth even when Redis secondary storage is
    // enabled, so losing the cache costs one database read rather than signing
    // everyone out or voiding pending verifications.
    session: {
      storeSessionInDatabase: true,
    },
    verification: {
      storeInDatabase: true,
    },
    databaseHooks: { user: { create: { before: withNewUserName } } },
    // Keeps `userSchema.id` a `z.uuid()` for every app parsing this user.
    advanced: {
      database: { generateId: 'uuid', joins: true },
      ipAddress: { ipAddressHeaders: [AUTH_CLIENT_IP_HEADER] },
      // Unset, better-auth awaits its emails, so a known address answers slower than an unknown.
      ...(options.runInBackground ? { backgroundTasks: { handler: options.runInBackground } } : {}),
    },
    plugins: [
      adminPlugin,
      // The desktop webview cannot keep cross-site cookies, so it authenticates with a token.
      bearer(),
      expo(),
      buildEmailOtpPlugin(options),
      buildMagicLinkPlugin(options),
      buildTwoFactorPlugin(),
      passkey({
        rpID: options.passkey.rpID,
        rpName: AUTH_APP_NAME,
        origin: [...options.passkey.origins],
      }),
      ...(options.refuseBreachedPasswords ? [buildBreachedPasswordsPlugin()] : []),
      // Only for the schema handed to /docs; its Scalar page stays off.
      ...(options.describeRoutes ? [openAPI({ disableDefaultReference: true })] : []),
    ],
  } as const satisfies BetterAuthOptions;
}
