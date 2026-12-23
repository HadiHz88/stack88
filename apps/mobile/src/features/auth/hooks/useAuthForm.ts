import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { signInWithPassword, signUpWithPassword } from '@/features/auth/api/auth.api';
import type { AuthMessageKey, AuthMode } from '@/features/auth/model/auth.types';
import { authErrorKey } from '@/features/auth/utils/auth-errors.utils';

export function useAuthForm() {
  const { t } = useTranslation(['auth', 'common']);
  const [mode, setMode] = useState<AuthMode>('sign-in');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorKey, setErrorKey] = useState<AuthMessageKey | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(): Promise<void> {
    setErrorKey(null);
    setIsSubmitting(true);

    try {
      const result =
        mode === 'sign-in'
          ? await signInWithPassword({ email, password })
          : await signUpWithPassword({ name, email, password });
      setErrorKey(result.messageKey ?? null);
    } catch (reason: unknown) {
      setErrorKey(authErrorKey(reason));
    } finally {
      setIsSubmitting(false);
    }
  }

  function toggleMode(): void {
    setErrorKey(null);
    setMode((current) => (current === 'sign-in' ? 'sign-up' : 'sign-in'));
  }

  return {
    mode,
    name,
    email,
    password,
    errorMessage: errorKey === null ? null : t(errorKey),
    isSubmitting,
    setName,
    setEmail,
    setPassword,
    submit,
    toggleMode,
  };
}
