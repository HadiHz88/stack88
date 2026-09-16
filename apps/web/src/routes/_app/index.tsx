import { createFileRoute } from '@tanstack/react-router';

import { useRequiredSession } from '$/features/auth/hooks/useSession';
import { useSignOut } from '$/features/auth/hooks/useSignOut';
import { ProfileCard } from '$/features/users/components/ProfileCard';

export const Route = createFileRoute('/_app/')({
  component: HomePage,
});

function HomePage() {
  const { user } = useRequiredSession();
  const { signOut, isPending } = useSignOut();

  return (
    <section className="max-w-2xl space-y-6">
      <p className="text-sm font-semibold tracking-[0.2em] text-accent uppercase">Signed in</p>
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Hello {user.name}.</h1>
      <p className="leading-7 text-muted">
        You are signed in as {user.email}. Build the first feature under <code>src/features</code>{' '}
        and give it a route in <code>src/routes/_app</code>.
      </p>
      <p className="leading-7 text-muted">
        The card below comes from <code>GET /users/me</code> on the API, validated in the browser
        with the same <code>userSchema</code> the API validates it with.
      </p>
      <ProfileCard />
      <button
        className="rounded-md border border-line bg-surface px-4 py-2 text-sm font-medium disabled:opacity-60"
        disabled={isPending}
        onClick={() => signOut()}
        type="button"
      >
        {isPending ? 'Signing out…' : 'Sign out'}
      </button>
    </section>
  );
}
