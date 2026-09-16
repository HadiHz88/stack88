import { Link } from '@tanstack/react-router';

export function Header() {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link className="font-semibold tracking-tight" to="/">
          monostack-kit
        </Link>
        <nav aria-label="Primary navigation" className="flex items-center gap-4 text-sm text-muted">
          <Link activeOptions={{ exact: true }} activeProps={{ className: 'text-ink' }} to="/">
            Home
          </Link>
        </nav>
      </div>
    </header>
  );
}
