import { useQueryClient } from '@tanstack/react-query';

import type { User } from '@project-manager/schemas';
import { toast } from '@project-manager/ui';

import { USERS_QUERY_KEYS } from '$/features/users/model/users.constants';

export function useApplyMe() {
  const queryClient = useQueryClient();

  return async (updated: User, message: string): Promise<void> => {
    queryClient.setQueryData(USERS_QUERY_KEYS.ME, updated);
    // The session carries the user too, and lives in the auth feature's cache.
    await queryClient.invalidateQueries();
    toast.success(message);
  };
}
