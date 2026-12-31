import { useQuery } from '@tanstack/react-query';

import { identityQueryOptions } from '$/features/users/queries/users.queries';

export function useIdentityRequirement() {
  const { data, error } = useQuery(identityQueryOptions);

  return { requirement: data, error: data === undefined ? error : null };
}
