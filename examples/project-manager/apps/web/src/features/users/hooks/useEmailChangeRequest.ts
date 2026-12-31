import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';

import type { IdentityRequirement } from '@project-manager/schemas';

import { requestEmailChange } from '$/features/users/api/users.api';
import { useIdentityErrorMessage } from '$/features/users/hooks/useIdentityErrorMessage';
import { useIdentityFieldErrors } from '$/features/users/hooks/useIdentityFieldErrors';
import { createEmailChangeFormSchema } from '$/features/users/model/identity-form.factory';
import { IDENTITY_FORM_DEFAULTS } from '$/features/users/model/identity.constants';
import type { EmailChangeFormValues } from '$/features/users/model/identity.types';
import { identityErrorField, toIdentityProof } from '$/features/users/utils/identity.utils';

export function useEmailChangeRequest(
  requirement: IdentityRequirement,
  onSent: (newEmail: string) => void,
) {
  const form = useForm<EmailChangeFormValues>({
    resolver: zodResolver(createEmailChangeFormSchema(requirement)),
    defaultValues: { ...IDENTITY_FORM_DEFAULTS, newEmail: '' },
  });
  const fieldError = useIdentityFieldErrors(form);

  const { mutate, isPending, error } = useMutation({
    mutationFn: ({ newEmail, ...identity }: EmailChangeFormValues) =>
      requestEmailChange({ newEmail, proof: toIdentityProof(identity) }),
    onSuccess: (_sent, { newEmail }) => onSent(newEmail),
    onError: (mutationError) => {
      const field = identityErrorField(mutationError);

      if (field !== undefined) {
        form.setError(
          field,
          { type: 'server', message: mutationError.message },
          { shouldFocus: true },
        );
      }
    },
  });

  return {
    form,
    onSubmit: form.handleSubmit((values) => mutate(values)),
    newEmailError: fieldError('newEmail'),
    isPending,
    errorMessage: useIdentityErrorMessage(error),
  };
}
