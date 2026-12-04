import { createFileRoute, notFound, Outlet } from '@tanstack/react-router';

import { env } from '$/lib/env';
import { DevHeader } from '$/shared/components/layout/DevHeader';

export const Route = createFileRoute('/_dev')({
  beforeLoad: () => {
    if (!env.isDev) {
      // TanStack Router renders the not-found boundary by throwing a NotFoundError object.
      // oxlint-disable-next-line @typescript-eslint/only-throw-error
      throw notFound();
    }
  },
  component: DevLayout,
});

function DevLayout() {
  return (
    <div className="min-h-svh bg-canvas text-ink">
      <DevHeader />
      <Outlet />
    </div>
  );
}
