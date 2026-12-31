import type { BaseSyntheticEvent } from 'react';
import type { UseFormRegister } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Button, Callout, FormField } from '@project-manager/ui';

type Props = {
  form: {
    register: UseFormRegister<{ email: string }>;
    onSubmit: (event?: BaseSyntheticEvent) => Promise<void>;
    fieldErrors: { email: string | undefined };
    isPending: boolean;
    errorMessage: string | null;
  };
  submitLabel: string;
  pendingLabel: string;
};

export function EmailStepForm({ form, submitLabel, pendingLabel }: Props) {
  const { t } = useTranslation('auth');
  const { register, onSubmit, fieldErrors, isPending, errorMessage } = form;

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={(event) => void onSubmit(event)}>
      <FormField
        {...register('email')}
        autoComplete="email"
        error={fieldErrors.email}
        label={t('fields.email')}
        type="email"
      />

      {errorMessage === null ? null : <Callout variant="danger">{errorMessage}</Callout>}

      <Button loading={isPending} type="submit">
        {isPending ? pendingLabel : submitLabel}
      </Button>
    </form>
  );
}
