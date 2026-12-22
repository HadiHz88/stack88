import { emailOTP, magicLink, twoFactor } from 'better-auth/plugins';

import {
  AUTH_APP_NAME,
  AUTH_MAGIC_LINK_EXPIRES_IN_MINUTES,
  AUTH_MAGIC_LINK_EXPIRES_IN_SECONDS,
  AUTH_OTP_ALLOWED_ATTEMPTS,
  AUTH_OTP_EXPIRES_IN_MINUTES,
  AUTH_OTP_EXPIRES_IN_SECONDS,
  AUTH_OTP_LENGTH,
} from './better-auth.constants.js';
import type { BetterAuthFactoryOptions } from './better-auth.types.js';
import { requestLocale } from './better-auth.utils.js';

export function buildEmailOtpPlugin({ mail, methods }: BetterAuthFactoryOptions) {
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

export function buildMagicLinkPlugin({ mail, methods }: BetterAuthFactoryOptions) {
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

export function buildTwoFactorPlugin({ mail }: BetterAuthFactoryOptions) {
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
