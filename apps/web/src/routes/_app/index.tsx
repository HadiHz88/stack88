import { createFileRoute } from '@tanstack/react-router';

import { SignOutButton } from '$/features/auth/components/SignOutButton';
import { ProfileCard } from '$/features/users/components/ProfileCard';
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
    <section className="max-w-2xl space-y-6">
      <ProfileGreeting />
      <ProfileCard />
      <SignOutButton />
    </section>
  );
}
