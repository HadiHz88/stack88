import { i18n } from '$/lib/i18n/i18n';

export function pageTitle(section?: string) {
  const appName = i18n.t('appName');
  const title = section ? `${section} — ${appName}` : appName;

  return {
    meta: [{ title }],
  };
}
