import { Field } from '@base-ui/react/field';

import { Input } from '../input/Input.js';
import type { FormFieldProps } from './form-field.types.js';

export function FormField({
  label,
  description,
  error,
  type = 'text',
  ...inputProps
}: FormFieldProps) {
  const hasError = error !== undefined;

  return (
    <Field.Root className="flex flex-col gap-1.5" invalid={hasError}>
      <Field.Label className="font-medium text-sm text-ink">{label}</Field.Label>
      <Field.Control
        {...inputProps}
        aria-invalid={hasError || undefined}
        render={<Input />}
        type={type}
      />
      {description === undefined ? null : (
        <Field.Description className="text-xs text-muted">{description}</Field.Description>
      )}
      {hasError ? (
        <Field.Error className="font-medium text-sm text-danger" match>
          {error}
        </Field.Error>
      ) : null}
    </Field.Root>
  );
}
