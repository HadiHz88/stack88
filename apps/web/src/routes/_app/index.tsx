import { createFileRoute } from '@tanstack/react-router';

import { HomeEmptyState } from '$/features/home/components/HomeEmptyState';
import { ProfileGreeting } from '$/features/users/components/ProfileGreeting';
import { meQueryOptions } from '$/features/users/queries/users.queries';
import { prefetchQueryQuietly } from '$/lib/query-client.utils';
import { pageTitle } from '$/lib/router.utils';

export const Route = createFileRoute('/_app/')({
  head: () => pageTitle(),
  loader: ({ context }) => prefetchQueryQuietly(context.queryClient, meQueryOptions),
  component: HomePage,
});

function HomePage() {
  return (
    <div className="space-y-8">
      <ProfileGreeting />
      <HomeEmptyState />
    </div>
  );
}
