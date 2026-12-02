import { authClient } from '$/features/auth/api/auth-client';

export function useSession() {
  const { data, isPending, error, refetch } = authClient.useSession();

  return {
    user: data?.user ?? null,
    isPending,
    error,
    refetch,
  };
}
