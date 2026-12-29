import { redirect } from '@tanstack/react-router';

import { TWO_FACTOR_CHALLENGE, type AuthConfig, type AuthMethod } from '@stack88/schemas';

import { isAuthMethodAvailable } from '$/features/auth/utils/auth-config.utils';
import { isDesktop } from '$/lib/desktop.utils';

// For the `beforeLoad` of a page that only makes sense while `method` is on.
export function requireAuthMethod(config: AuthConfig, method: AuthMethod): void {
  if (!isAuthMethodAvailable(config, method, isDesktop())) {
    // TanStack Router redirects by throwing a Redirect object.
    // oxlint-disable-next-line @typescript-eslint/only-throw-error
    throw redirect({ to: '/sign-in', replace: true });
  }
}

// The API sends an opened magic link, or a Google or GitHub sign-in, back with this error when the account has two-step
// verification on; the challenge itself is already in a cookie.
export function continueToTwoFactor(search: {
  error?: string | undefined;
  redirect?: string | undefined;
}): void {
  if (search.error === TWO_FACTOR_CHALLENGE.REDIRECT_ERROR) {
    // oxlint-disable-next-line @typescript-eslint/only-throw-error
    throw redirect({
      to: '/sign-in/two-factor',
      search: { redirect: search.redirect },
      replace: true,
    });
  }
}
