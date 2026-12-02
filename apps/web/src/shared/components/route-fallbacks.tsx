import { Link, type ErrorComponentProps } from '@tanstack/react-router';

export function RouteErrorFallback({ error, reset }: ErrorComponentProps) {
  return (
    <section className="mx-auto max-w-xl space-y-4 px-6 py-24 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="leading-7 text-muted">
        This page could not be displayed. Try again in a moment.
      </p>
      {import.meta.env.DEV ? (
        <pre className="overflow-x-auto rounded-md border border-line bg-surface p-4 text-left text-xs text-muted">
          {error instanceof Error ? error.message : String(error)}
        </pre>
      ) : null}
      <button
        className="rounded-md border border-line bg-surface px-4 py-2 text-sm font-medium"
        onClick={reset}
        type="button"
      >
        Try again
      </button>
    </section>
  );
}

export function RouteNotFoundFallback() {
  return (
    <section className="mx-auto max-w-xl space-y-4 px-6 py-24 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">Page not found</h1>
      <p className="leading-7 text-muted">This page does not exist or is no longer available.</p>
      <Link className="text-sm font-medium text-accent" to="/">
        Back home
      </Link>
    </section>
  );
}
