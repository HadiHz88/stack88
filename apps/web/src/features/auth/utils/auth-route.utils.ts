import { redirect } from '@tanstack/react-router';

import type { AuthConfig, AuthMethod } from '@stack88/schemas';

// For the `beforeLoad` of a page that only makes sense while `method` is on.
export function requireAuthMethod(config: AuthConfig, method: AuthMethod): void {
  if (!config.methods.includes(method)) {
    // TanStack Router redirects by throwing a Redirect object.
    // oxlint-disable-next-line @typescript-eslint/only-throw-error
    throw redirect({ to: '/sign-in', replace: true });
  }
}
