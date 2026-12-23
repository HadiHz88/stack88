import { Field } from '@base-ui/react/field';
import { WarningCircleIcon } from '@phosphor-icons/react';

import type { FieldLayoutProps } from './form-field.types.js';

export function FieldLayout({
  label,
  description,
  error,
  labelsButton = false,
  children,
}: FieldLayoutProps) {
  const hasError = error !== undefined;

  return (
    <Field.Root className="flex flex-col gap-1.5" invalid={hasError}>
      <Field.Label
        className="font-medium text-sm text-ink"
        nativeLabel={!labelsButton}
        render={labelsButton ? <div /> : undefined}
      >
        {label}
      </Field.Label>
      {children}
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
