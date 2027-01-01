import { useController, useFormContext } from 'react-hook-form';

import { useIdentityFieldErrors } from '$/features/users/hooks/useIdentityFieldErrors';

export function useEmailedCode() {
  const form = useFormContext<{ code: string }>();
  const { field } = useController({ control: form.control, name: 'code' });
  const fieldError = useIdentityFieldErrors(form);

  return { field, error: fieldError('code') };
}
