import { createFileRoute } from '@tanstack/react-router';

import { i18n } from '$/lib/i18n/i18n';
import { pageTitle } from '$/lib/router.utils';
import { RouteNotFoundFallback } from '$/shared/components/RouteNotFoundFallback';

export const Route = createFileRoute('/_app/$')({
  head: () => pageTitle(i18n.t('errors.notFoundTitle')),
  component: RouteNotFoundFallback,
});
