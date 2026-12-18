import { i18n } from '$/lib/i18n/i18n';

import { AUTH_ROUTE_PATHS } from './router.constants';

export function pageTitle(section?: string) {
  const appName = i18n.t('appName');
  const title = section ? `${section} — ${appName}` : appName;

  return {
    meta: [{ title }],
  };
}

export function isAuthPath(pathname: string): boolean {
  return AUTH_ROUTE_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}
