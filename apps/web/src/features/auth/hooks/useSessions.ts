import { useQuery } from '@tanstack/react-query';

import { sessionsQueryOptions } from '$/features/auth/queries/auth.queries';

export function useSessions() {
  return useQuery(sessionsQueryOptions);
}
