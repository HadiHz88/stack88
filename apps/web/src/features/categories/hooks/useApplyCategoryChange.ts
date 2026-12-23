import { useQueryClient } from '@tanstack/react-query';

import { toast } from '@stack88/ui';

export function useApplyCategoryChange() {
  const queryClient = useQueryClient();

  return async (message: string): Promise<void> => {
    // Posts carry their categories' names too, and live in the posts feature's cache.
    await queryClient.invalidateQueries();
    toast.success(message);
  };
}
