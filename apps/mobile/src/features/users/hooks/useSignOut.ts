import { useState } from 'react';

import { authClient } from '@/lib/auth-client';

export function useSignOut() {
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function signOut(): Promise<void> {
    setIsSigningOut(true);

    try {
      await authClient.signOut();
    } finally {
      setIsSigningOut(false);
    }
  }

  return { signOut, isSigningOut };
}
