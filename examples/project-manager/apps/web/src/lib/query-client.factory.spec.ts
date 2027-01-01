import { MutationObserver, QueryObserver, type QueryClient } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@project-manager/contracts/client';

import { createAppQueryClient } from './query-client.factory';

const unauthorized = new ApiError({ status: 401, error: 'Unauthorized', message: 'Sign in.' });
const forbidden = new ApiError({ status: 403, error: 'Forbidden', message: 'No.' });

async function failQuery(queryClient: QueryClient, error: Error): Promise<void> {
  const observer = new QueryObserver(queryClient, {
    queryKey: ['test'],
    queryFn: () => Promise.reject(error),
    retry: false,
  });

  await observer.refetch();
}

async function failMutation(queryClient: QueryClient, error: Error): Promise<void> {
  const observer = new MutationObserver(queryClient, { mutationFn: () => Promise.reject(error) });

  await observer.mutate().catch(() => undefined);
}

function setup(path: string) {
  window.history.replaceState(null, '', path);
  const onUnauthorized = vi.fn<(redirect: string) => void>();
  const queryClient = createAppQueryClient(onUnauthorized);
  queryClient.setQueryData(['cached'], 'previous identity');

  return { onUnauthorized, queryClient };
}

afterEach(() => {
  window.history.replaceState(null, '', '/');
});

describe.each([
  ['query', failQuery],
  ['mutation', failMutation],
])('a %s answered with 401', (_, fail) => {
  it('clears the cache and sends the visitor to sign in, back to where they were', async () => {
    const { onUnauthorized, queryClient } = setup('/settings?tab=security');

    await fail(queryClient, unauthorized);

    expect(onUnauthorized).toHaveBeenCalledWith('/settings?tab=security');
    expect(queryClient.getQueryData(['cached'])).toBeUndefined();
  });

  it('does nothing on an auth page, where a 401 is the expected answer', async () => {
    const { onUnauthorized, queryClient } = setup('/sign-in/two-factor');

    await fail(queryClient, unauthorized);

    expect(onUnauthorized).not.toHaveBeenCalled();
    expect(queryClient.getQueryData(['cached'])).toBe('previous identity');
  });

  it('ignores other failures', async () => {
    const { onUnauthorized, queryClient } = setup('/settings');

    await fail(queryClient, forbidden);

    expect(onUnauthorized).not.toHaveBeenCalled();
  });
});
