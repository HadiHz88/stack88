import { createRootRouteWithContext, HeadContent, Outlet } from '@tanstack/react-router';
import { TanStackRouterDevtools } from '@tanstack/router-devtools';

import { env } from '$/lib/env';
import type { RouterContext } from '$/lib/router.types';

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
});

function RootLayout() {
  return (
    <>
      <HeadContent />
      <Outlet />
      {env.isDev ? <TanStackRouterDevtools position="bottom-right" /> : null}
    </>
  );
}
