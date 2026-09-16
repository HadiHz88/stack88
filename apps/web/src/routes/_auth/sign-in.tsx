import { createFileRoute, Link } from '@tanstack/react-router';

import { SignInForm } from '$/features/auth/components/SignInForm';

export const Route = createFileRoute('/_auth/sign-in')({
  component: SignInPage,
});

function SignInPage() {
  const { redirect } = Route.useSearch();

  return (
    <div className="space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
        <p className="text-sm text-muted">Use your email and password.</p>
      </div>

      <div className="rounded-lg border border-line bg-surface p-6">
        <SignInForm redirect={redirect} />
      </div>

      <p className="text-center text-sm text-muted">
        No account yet?{' '}
        <Link className="font-medium text-accent" search={{ redirect }} to="/sign-up">
          Create one
        </Link>
      </p>
    </div>
  );
}
