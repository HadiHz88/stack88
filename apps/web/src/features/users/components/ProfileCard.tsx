import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';

import { ApiError } from '$/lib/api-client';

import { meQueryOptions } from '../queries/users.queries';

const memberSinceFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'long' });

function Card({ children }: { children: ReactNode }) {
  return (
    <section className="space-y-3 rounded-md border border-line bg-surface p-6">
      <h2 className="text-xs font-semibold tracking-[0.2em] text-muted uppercase">Your profile</h2>
      {children}
    </section>
  );
}

export function ProfileCard() {
  const { data: user, isPending, error } = useQuery(meQueryOptions);

  if (isPending) {
    return (
      <Card>
        <p className="text-sm text-muted">Loading…</p>
      </Card>
    );
  }

  if (error !== null) {
    return (
      <Card>
        <p className="text-sm text-red-600" role="alert">
          {error instanceof ApiError ? error.message : 'Your profile could not be loaded.'}
        </p>
      </Card>
    );
  }

  return (
    <Card>
      <p className="text-lg font-medium">{user.name}</p>
      <p className="text-sm text-muted">{user.email}</p>
      <p className="text-sm text-muted">
        Member since {memberSinceFormat.format(new Date(user.createdAt))}
      </p>
    </Card>
  );
}
