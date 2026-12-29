import { useQuery } from '@tanstack/react-query';

import { CREDENTIAL_PROVIDER_ID } from '$/features/auth/model/auth.constants';
import { accountsQueryOptions } from '$/features/auth/queries/auth.queries';

// Someone who joined with a social provider, or with a code before passwords were on, has none.
// Undefined until the answer is in.
export function useHasPassword(): boolean | undefined {
  const { data, isError } = useQuery(accountsQueryOptions);

  return isError || data?.some(({ providerId }) => providerId === CREDENTIAL_PROVIDER_ID);
}
