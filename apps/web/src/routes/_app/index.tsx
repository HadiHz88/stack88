import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { Button } from '@monostack-kit/ui';

import { useSignOut } from '$/features/auth/hooks/useSignOut';
import { ProfileCard } from '$/features/users/components/ProfileCard';
import { meQueryOptions } from '$/features/users/queries/users.queries';
import { pageTitle } from '$/lib/router.utils';

export const Route = createFileRoute('/_app/')({
  head: () => pageTitle(),
  loader: ({ context }) => context.queryClient.query(meQueryOptions),
  component: HomePage,
});

function HomePage() {
  const { t } = useTranslation('auth');
  const { session } = Route.useRouteContext();
  const { signOut, isPending } = useSignOut();

  return (
    <section className="max-w-2xl space-y-6">
      <p className="text-sm font-semibold tracking-[0.2em] text-accent uppercase">
        {t('signedIn.badge')}
      </p>
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
        {t('signedIn.greeting', { name: session.user.name })}
      </h1>
      <p className="leading-7 text-muted">{t('signedIn.summary', { email: session.user.email })}</p>
      <ProfileCard />
      <Button loading={isPending} onClick={() => signOut()} variant="outline">
        {isPending ? t('signedIn.signingOut') : t('signedIn.signOut')}
      </Button>
    </section>
  );
}
