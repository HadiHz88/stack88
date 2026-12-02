import { useSession } from './useSession';

export function useRequiredSession() {
  const session = useSession();

  if (session.user === null) {
    throw new Error('useRequiredSession must be used behind the /_app route guard.');
  }

  return { ...session, user: session.user };
}
