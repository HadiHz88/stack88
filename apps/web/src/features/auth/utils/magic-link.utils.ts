import { MAGIC_LINK_ERROR_PATH } from '$/features/auth/model/auth.constants';
import type { MagicLinkCallbacks } from '$/features/auth/model/auth.types';
import { parseRedirectTarget } from '$/features/auth/utils/redirect-target.utils';

// The link is opened on the API, which then sends the browser back here, so it needs full URLs.
export function magicLinkCallbacks(
  redirect: string | undefined,
  origin: string,
): MagicLinkCallbacks {
  const target = parseRedirectTarget(redirect);
  const callback = new URL(target.pathname, origin);

  for (const [key, value] of Object.entries(target.search)) {
    callback.searchParams.set(key, value);
  }

  return {
    callbackURL: callback.href,
    newUserCallbackURL: callback.href,
    errorCallbackURL: new URL(MAGIC_LINK_ERROR_PATH, origin).href,
  };
}
