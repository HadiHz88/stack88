import { createRootRouteWithContext, HeadContent, Outlet } from '@tanstack/react-router';
import { TanStackRouterDevtools } from '@tanstack/router-devtools';

import { env } from '$/lib/env';
import type { RouterContext } from '$/lib/router.types';
import { AppToaster } from '$/shared/components/AppToaster';

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
});

function RootLayout() {
  return (
    <>
      <HeadContent />
      <Outlet />
      <AppToaster />
      {env.isDev ? <TanStackRouterDevtools position="bottom-right" /> : null}
    </>
  );
}
