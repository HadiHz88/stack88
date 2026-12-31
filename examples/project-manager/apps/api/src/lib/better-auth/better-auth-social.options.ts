import type { BetterAuthOptions } from 'better-auth';

import { USER_NAME_MAX_LENGTH } from '@project-manager/schemas';

import { appleClientSecret } from './better-auth-apple.utils.js';
import { AUTH_UNVERIFIED_SOCIAL_EMAIL_ERROR } from './better-auth.constants.js';
import type { BetterAuthFactoryOptions } from './better-auth.types.js';

type SocialProviders = NonNullable<BetterAuthOptions['socialProviders']>;
type ValidateUserInfo = NonNullable<NonNullable<BetterAuthOptions['user']>['validateUserInfo']>;

// The provider's picture is left out: it sits on a host the web app's Content-Security-Policy
// refuses.
function socialProfile(name: string | null | undefined) {
  return { name: (name ?? '').slice(0, USER_NAME_MAX_LENGTH), image: undefined };
}

export function buildSocialProviders({
  socialProviders: { google, apple, github },
}: BetterAuthFactoryOptions): SocialProviders {
  return {
    ...(google
      ? {
          google: {
            ...google,
            // Without it Google silently reuses the last account, even after signing out here.
            prompt: 'select_account',
            mapProfileToUser: ({ name }) => socialProfile(name),
          },
        }
      : {}),
    ...(apple
      ? {
          apple: {
            clientId: apple.clientId,
            // A getter, so each exchange signs a new one: Apple's expire, and a value built at
            // startup would stop working while the API keeps running.
            get clientSecret() {
              return appleClientSecret(apple);
            },
            mapProfileToUser: ({ name }) => socialProfile(name),
          },
        }
      : {}),
    ...(github
      ? {
          github: {
            ...github,
            mapProfileToUser: ({ name, login }) => socialProfile(name || login),
          },
        }
      : {}),
  };
}

// An address nobody confirmed could belong to someone else, who would then find it taken.
export const refuseUnverifiedSocialEmail: ValidateUserInfo = ({ user, source }) =>
  source.method === 'oauth' && source.action === 'create-user' && user.emailVerified !== true
    ? { error: AUTH_UNVERIFIED_SOCIAL_EMAIL_ERROR }
    : undefined;
