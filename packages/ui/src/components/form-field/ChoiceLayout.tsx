import { Field } from '@base-ui/react/field';
import { WarningCircleIcon } from '@phosphor-icons/react';

import { choiceLayoutVariants } from './choice-layout.styles.js';
import type { ChoiceLayoutProps } from './form-field.types.js';

export function ChoiceLayout({
  label,
  description,
  error,
  disabled,
  controlSide,
  className,
  children,
}: ChoiceLayoutProps) {
  const styles = choiceLayoutVariants({ controlSide });
  const hasError = error !== undefined;

  return (
    <Field.Root className={styles.root({ className })} disabled={disabled} invalid={hasError}>
      <div className={styles.control()}>{children}</div>
      <div className={styles.text()}>
        <Field.Label className={styles.label()}>{label}</Field.Label>
        {description === undefined ? null : (
          <Field.Description className={styles.description()}>{description}</Field.Description>
        )}
        {hasError ? (
          <Field.Error className={styles.error()} match>
            <WarningCircleIcon
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
              weight="fill"
            />
            {error}
          </Field.Error>
        ) : null}
      </div>
    </Field.Root>
  );
}
