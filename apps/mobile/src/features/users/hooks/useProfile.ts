import { useEffect, useState } from 'react';

import { ApiError } from '@stack88/contracts/client';
import type { User } from '@stack88/schemas';

import { getMe } from '@/features/users/api/users.api';

export function useProfile(fallbackErrorMessage: string) {
  const [profile, setProfile] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProfile(): Promise<void> {
      try {
        const user = await getMe(controller.signal);
        setProfile(user);
        setError(null);
      } catch (reason: unknown) {
        if (controller.signal.aborted) {
          return;
        }
        setError(
          reason instanceof ApiError && reason.sentByApi ? reason.message : fallbackErrorMessage,
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadProfile();

    return () => {
      controller.abort();
    };
  }, [fallbackErrorMessage]);

  return { profile, error, isLoading };
}
