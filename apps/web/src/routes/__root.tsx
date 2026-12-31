import { createRootRouteWithContext, HeadContent, Outlet } from '@tanstack/react-router';
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools';

import { env } from '$/lib/env';
import type { RouterContext } from '$/lib/router.types';
import { AppDirection } from '$/shared/components/AppDirection';
import { AppTableLabels } from '$/shared/components/AppTableLabels';
import { AppToaster } from '$/shared/components/AppToaster';

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
});

function RootLayout() {
  return (
    <AppDirection>
      <HeadContent />
      <AppTableLabels>
        <Outlet />
      </AppTableLabels>
      <AppToaster />
      {env.isDev ? <TanStackRouterDevtools position="bottom-right" /> : null}
    </AppDirection>
  );
}
