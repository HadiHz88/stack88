import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { expo } from '@better-auth/expo';
import { passkey } from '@better-auth/passkey';

// The passkey endpoints return WebAuthn types; without this import declaration emit cannot name them.
import type {} from '@simplewebauthn/server';

import type { BetterAuthOptions } from 'better-auth';
import { admin, bearer, emailOTP, magicLink, openAPI, twoFactor } from 'better-auth/plugins';

import * as schema from '../../database/schema/index.js';
import {
  AUTH_APP_NAME,
  AUTH_BASE_PATH,
  AUTH_CLIENT_IP_HEADER,
  AUTH_MAGIC_LINK_EXPIRES_IN_MINUTES,
  AUTH_MAGIC_LINK_EXPIRES_IN_SECONDS,
  AUTH_OTP_ALLOWED_ATTEMPTS,
  AUTH_OTP_EXPIRES_IN_MINUTES,
  AUTH_OTP_EXPIRES_IN_SECONDS,
  AUTH_OTP_LENGTH,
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
      sendResetPassword: async (
        { user, url }: { user: { email: string; name: string }; url: string },
        request?: Request,
      ) => {
        await mail?.sendResetPassword({
          to: user.email,
          name: user.name,
          url,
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

function buildEmailOtpPlugin({ mail, methods }: BetterAuthFactoryOptions) {
  return emailOTP({
    otpLength: AUTH_OTP_LENGTH,
    expiresIn: AUTH_OTP_EXPIRES_IN_SECONDS,
    allowedAttempts: AUTH_OTP_ALLOWED_ATTEMPTS,
    storeOTP: 'hashed',
    overrideDefaultEmailVerification: true,
    // With passwords on, sign-up asks for one, and a code sign-in would otherwise create a
    // passwordless account for any address typed in.
    disableSignUp: methods.includes('password'),
    sendVerificationOTP: async ({ email, otp, type }, ctx) => {
      // The send endpoint stays mounted for email verification, so it must not mail sign-in codes
      // nobody can use.
      if (type === 'sign-in' && !methods.includes('email-code')) {
        return;
      }

      await mail?.sendOneTimeCode({
        to: email,
        code: otp,
        purpose: type,
        expiresInMinutes: AUTH_OTP_EXPIRES_IN_MINUTES,
        locale: requestLocale(ctx),
      });
    },
  });
}

function buildMagicLinkPlugin({ mail, methods }: BetterAuthFactoryOptions) {
  return magicLink({
    expiresIn: AUTH_MAGIC_LINK_EXPIRES_IN_SECONDS,
    storeToken: 'hashed',
    disableSignUp: methods.includes('password'),
    sendMagicLink: async ({ email, url }, ctx) => {
      await mail?.sendMagicLink({
        to: email,
        url,
        expiresInMinutes: AUTH_MAGIC_LINK_EXPIRES_IN_MINUTES,
        locale: requestLocale(ctx),
      });
    },
  });
}

function buildTwoFactorPlugin({ mail }: BetterAuthFactoryOptions) {
  return twoFactor({
    issuer: AUTH_APP_NAME,
    otpOptions: {
      digits: AUTH_OTP_LENGTH,
      period: AUTH_OTP_EXPIRES_IN_MINUTES,
      sendOTP: async ({ user, otp }, ctx) => {
        await mail?.sendOneTimeCode({
          to: user.email,
          code: otp,
          purpose: 'two-factor',
          expiresInMinutes: AUTH_OTP_EXPIRES_IN_MINUTES,
          locale: requestLocale(ctx),
        });
      },
    },
  });
}

export function buildBetterAuthOptions(options: BetterAuthFactoryOptions) {
  const adminPlugin = admin();

  return {
    appName: AUTH_APP_NAME,
    basePath: AUTH_BASE_PATH,
    secret: options.secret,
    baseURL: options.baseURL,
    trustedOrigins: [...options.trustedOrigins],
    database: drizzleAdapter(options.db, {
      provider: 'pg',
      usePlural: true,
      schema,
    }),
    disabledPaths: [...disabledAuthPaths(options.methods), ...userRecordPaths(adminPlugin)],
    ...buildEmailAuthOptions(options),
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
      database: { generateId: 'uuid' },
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
      buildTwoFactorPlugin(options),
      passkey({
        rpID: options.passkey.rpID,
        rpName: AUTH_APP_NAME,
        origin: [...options.passkey.origins],
      }),
      // Only for the schema handed to /docs; its Scalar page stays off.
      ...(options.describeRoutes ? [openAPI({ disableDefaultReference: true })] : []),
    ],
  } as const satisfies BetterAuthOptions;
}
