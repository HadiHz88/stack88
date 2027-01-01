import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { describe, expect, it } from 'vitest';

import { ApiError } from '@stack88/contracts/client';

import { ForbiddenError } from '$/lib/forbidden.error';
import { i18n } from '$/lib/i18n/i18n';

import { RouteErrorFallback } from './RouteErrorFallback';

function routerWith(loader: () => void) {
  const rootRoute = createRootRoute();
  const pageRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    loader,
    component: () => <p>Loaded</p>,
    errorComponent: RouteErrorFallback,
  });

  return createRouter({
    routeTree: rootRoute.addChildren([pageRoute]),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  });
}

function renderPage(loader: () => void) {
  render(
    <I18nextProvider i18n={i18n}>
      <RouterProvider router={routerWith(loader)} />
    </I18nextProvider>,
  );
}

describe('RouteErrorFallback', () => {
  it('loads the page again when the user retries', async () => {
    const user = userEvent.setup();
    let calls = 0;
    renderPage(() => {
      calls += 1;
      if (calls === 1) {
        throw new Error('The first load fails');
      }
    });

    await user.click(await screen.findByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('Loaded')).toBeInTheDocument();
  });

  it.each([
    ['the page', new ForbiddenError()],
    [
      'the API',
      new ApiError({ status: 403, error: 'Forbidden', message: 'No.', errorCode: 'FORBIDDEN' }),
    ],
  ])('says the page is off limits when %s refuses, with nothing to retry', async (_by, error) => {
    renderPage(() => {
      throw error;
    });

    expect(
      await screen.findByRole('heading', { name: "You don't have access to this page" }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back home' })).toHaveAttribute('href', '/');
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument();
  });
});
