import { redirect } from '@tanstack/react-router';

import type { AuthConfig, AuthMethod } from '@stack88/schemas';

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
