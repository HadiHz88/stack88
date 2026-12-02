import { useQuery } from '@tanstack/react-query';

import { meQueryOptions } from '$/features/users/queries/users.queries';

export function useMe() {
  return useQuery(meQueryOptions);
}
