import { useQuery } from '@tanstack/react-query';

import { usePasskeyAdd } from '$/features/auth/hooks/usePasskeyAdd';
import { usePasskeyDelete } from '$/features/auth/hooks/usePasskeyDelete';
import { passkeysQueryOptions } from '$/features/auth/queries/auth.queries';
import { canUsePasskeys } from '$/features/auth/utils/passkey.utils';

export function usePasskeys() {
  const passkeysQuery = useQuery(passkeysQueryOptions);
  const add = usePasskeyAdd();
  const remove = usePasskeyDelete();

  return {
    isSupported: canUsePasskeys(),
    passkeys: passkeysQuery.data ?? [],
    isPending: passkeysQuery.isPending,
    isError: passkeysQuery.error !== null,
    add,
    remove,
  };
}
