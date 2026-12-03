import { Field } from '@base-ui/react/field';

import { Input, type InputProps } from './Input.js';

export type FormFieldProps = Omit<InputProps, 'id'> & {
  label: string;
  description?: string;
  error?: string;
};

export function FormField({
  label,
  description,
  error,
  type = 'text',
  ...inputProps
}: FormFieldProps) {
  const hasError = error !== undefined;

  return (
    <Field.Root className="gap-1.5 flex flex-col" invalid={hasError}>
      <Field.Label className="text-sm font-medium text-ink">{label}</Field.Label>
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
        <Field.Error className="text-sm text-danger" match>
          {error}
        </Field.Error>
      ) : null}
    </Field.Root>
  );
}
