import { authClient } from '../api/auth-client';

export function useSession() {
  const { data, isPending, error, refetch } = authClient.useSession();

  return {
    user: data?.user ?? null,
    isPending,
    error,
    refetch,
  };
}

export function useRequiredSession() {
  const session = useSession();

  if (session.user === null) {
    throw new Error('useRequiredSession must be used behind the /_app route guard.');
  }

  return { ...session, user: session.user };
}
