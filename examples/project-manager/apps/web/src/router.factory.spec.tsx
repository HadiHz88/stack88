import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import { render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import '$/lib/i18n/i18n';

import { createAppQueryClient } from '$/lib/query-client.factory';

import { createAppRouter } from './router.factory';

// Hoisted above the imports: the auth client keeps the `fetch` it finds when it loads.
vi.hoisted(() => {
  vi.stubGlobal('fetch', () =>
    Promise.resolve(new Response(null, { status: 500, headers: { 'x-request-id': 'request-1' } })),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('reports an error the error page caught, and shows the id of the failed request', async () => {
  const reportError = vi.fn<(error: unknown) => void>();
  vi.stubGlobal('reportError', reportError);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const queryClient = createAppQueryClient(vi.fn<(redirect: string) => void>());

  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={createAppRouter(queryClient)} />
    </QueryClientProvider>,
  );

  expect(await screen.findByText('request-1')).toBeInTheDocument();
  expect(reportError).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({ status: 500, requestId: 'request-1' }),
  );
});
