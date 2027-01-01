import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import '$/lib/zod.setup';
import '$/lib/desktop.setup';
import '$/lib/i18n/i18n';
import '$/styles/global.css';

import { createAppQueryClient } from '$/lib/query-client.factory';
import { createAppRouter } from '$/router.factory';

const queryClient = createAppQueryClient((redirect) => {
  void router.navigate({
    to: '/sign-in',
    search: { redirect },
    replace: true,
  });
});

const router = createAppRouter(queryClient);
const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root mount element #root not found.');
}

createRoot(rootElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
