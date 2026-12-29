import type { SignInCallbacks } from '$/features/auth/model/auth.types';
import { parseRedirectTarget } from '$/features/auth/utils/redirect-target.utils';

// A magic link, and Google and GitHub, return to the API, which then sends the browser back here, so
// it needs full URLs. `errorPath` is where a failed sign-in lands, or passes through on its way to
// the second step.
export function signInCallbacks(
  redirect: string | undefined,
  origin: string,
  errorPath: string,
): SignInCallbacks {
  const target = parseRedirectTarget(redirect);
  const callback = new URL(target.pathname, origin);

  for (const [key, value] of Object.entries(target.search)) {
    callback.searchParams.set(key, value);
  }

  const errorCallback = new URL(errorPath, origin);
  if (redirect !== undefined) {
    errorCallback.searchParams.set('redirect', redirect);
  }

  return {
    callbackURL: callback.href,
    newUserCallbackURL: callback.href,
    errorCallbackURL: errorCallback.href,
  };
}
