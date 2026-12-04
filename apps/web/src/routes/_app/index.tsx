import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { Button, Text } from '@monostack-kit/ui';

import { useSession } from '$/features/auth/hooks/useSession';
import { useSignOut } from '$/features/auth/hooks/useSignOut';
import { ProfileCard } from '$/features/users/components/ProfileCard';
import { meQueryOptions } from '$/features/users/queries/users.queries';
import { prefetchQueryQuietly } from '$/lib/query-client.utils';
import { pageTitle } from '$/lib/router.utils';

export const Route = createFileRoute('/_app/')({
  head: () => pageTitle(),
  loader: ({ context }) => prefetchQueryQuietly(context.queryClient, meQueryOptions),
  component: HomePage,
});

function HomePage() {
  const { t } = useTranslation('auth');
  const session = useSession();
  const { signOut, isPending } = useSignOut();

  return (
    <section className="max-w-2xl space-y-6">
      <Text tone="accent" variant="eyebrow">
        {t('signedIn.badge')}
      </Text>
      <Text variant="display">{t('signedIn.greeting', { name: session.user.name })}</Text>
      <Text tone="muted" variant="body">
        {t('signedIn.summary', { email: session.user.email })}
      </Text>
      <ProfileCard />
      <Button loading={isPending} onClick={() => signOut()} variant="outline">
        {isPending ? t('signedIn.signingOut') : t('signedIn.signOut')}
      </Button>
    </section>
  );
}
