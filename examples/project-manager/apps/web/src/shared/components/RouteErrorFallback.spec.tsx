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

import { i18n } from '$/lib/i18n/i18n';

import { RouteErrorFallback } from './RouteErrorFallback';

function routerFailingOnce() {
  let calls = 0;
  const rootRoute = createRootRoute();
  const pageRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    loader: () => {
      calls += 1;
      if (calls === 1) {
        throw new Error('The first load fails');
      }
    },
    component: () => <p>Loaded</p>,
    errorComponent: RouteErrorFallback,
  });

  return createRouter({
    routeTree: rootRoute.addChildren([pageRoute]),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  });
}

describe('RouteErrorFallback', () => {
  it('loads the page again when the user retries', async () => {
    const user = userEvent.setup();
    render(
      <I18nextProvider i18n={i18n}>
        <RouterProvider router={routerFailingOnce()} />
      </I18nextProvider>,
    );

    await user.click(await screen.findByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('Loaded')).toBeInTheDocument();
  });
});
