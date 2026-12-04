import { Field } from '@base-ui/react/field';
import { WarningCircleIcon } from '@phosphor-icons/react';

import { cn } from '../../styles/tv.utils.js';
import { Input } from '../input/Input.js';
import type { FormFieldProps } from './form-field.types.js';

export function FormField({
  label,
  description,
  error,
  action,
  type = 'text',
  className,
  ...inputProps
}: FormFieldProps) {
  const hasError = error !== undefined;
  const control = (
    <Field.Control
      {...inputProps}
      aria-invalid={hasError || undefined}
      className={cn(action === undefined ? undefined : 'pe-11', className)}
      render={<Input />}
      type={type}
    />
  );

  return (
    <Field.Root className="flex flex-col gap-1.5" invalid={hasError}>
      <Field.Label className="font-medium text-sm text-ink">{label}</Field.Label>
      {action === undefined ? (
        control
      ) : (
        <div className="relative">
          {control}
          <div className="absolute inset-y-0 end-1 flex items-center">{action}</div>
        </div>
      )}
      {description === undefined ? null : (
        <Field.Description className="text-xs text-muted">{description}</Field.Description>
      )}
      {hasError ? (
        <Field.Error className="font-medium flex items-start gap-1.5 text-sm text-danger" match>
          <WarningCircleIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" weight="fill" />
          {error}
        </Field.Error>
      ) : null}
    </Field.Root>
  );
}
