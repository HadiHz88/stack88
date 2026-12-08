import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { signInWithPassword, signUpWithPassword } from '@/features/auth/api/auth.api';
import type { AuthMode } from '@/features/auth/model/auth.types';

export function useAuthForm() {
  const { t } = useTranslation(['auth', 'common']);
  const [mode, setMode] = useState<AuthMode>('sign-in');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(): Promise<void> {
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const result =
        mode === 'sign-in'
          ? await signInWithPassword({ email, password })
          : await signUpWithPassword({ name, email, password });
      if (result.messageKey) {
        setErrorMessage(t(result.messageKey));
      } else if (result.message !== undefined) {
        setErrorMessage(result.message || t('errors.unexpected', { ns: 'common' }));
      }
    } catch (reason: unknown) {
      setErrorMessage(
        reason instanceof Error ? reason.message : t('errors.unexpected', { ns: 'common' }),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function toggleMode(): void {
    setErrorMessage(null);
    setMode((current) => (current === 'sign-in' ? 'sign-up' : 'sign-in'));
  }

  return {
    mode,
    name,
    email,
    password,
    errorMessage,
    isSubmitting,
    setName,
    setEmail,
    setPassword,
    submit,
    toggleMode,
  };
}
