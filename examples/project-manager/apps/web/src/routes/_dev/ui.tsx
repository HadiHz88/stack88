import { createFileRoute } from '@tanstack/react-router';

import { UiCatalog } from '$/features/ui-catalog/components/UiCatalog';
import { pageTitle } from '$/lib/router.utils';

export const Route = createFileRoute('/_dev/ui')({
  head: () => pageTitle('UI'),
  component: UiCatalog,
});
