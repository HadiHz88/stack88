import { NumberField as BaseNumberField } from '@base-ui/react/number-field';
import { MinusIcon, PlusIcon } from '@phosphor-icons/react';

import { FieldLayout } from '../form-field/FieldLayout.js';
import { numberFieldVariants } from './number-field.styles.js';
import type { NumberFieldProps } from './number-field.types.js';

export function NumberField({
  label,
  description,
  error,
  decrementLabel,
  incrementLabel,
  placeholder,
  step = 1,
  onValueChange,
  onBlur,
  inputRef,
  ...rootProps
}: NumberFieldProps) {
  const invalid = error !== undefined;
  const styles = numberFieldVariants({ invalid });

  return (
    <FieldLayout description={description} error={error} label={label}>
      <BaseNumberField.Root
        {...rootProps}
        onValueChange={(next) => onValueChange(next)}
        // Alt and an arrow key would otherwise step by 0.1, even through whole numbers.
        smallStep={step === 'any' ? undefined : step}
        step={step}
      >
        <BaseNumberField.Group className={styles.group()}>
          <BaseNumberField.Decrement
            aria-label={decrementLabel}
            className={styles.step({ className: styles.decrement() })}
          >
            <MinusIcon aria-hidden="true" className="size-4" weight="bold" />
          </BaseNumberField.Decrement>
          <BaseNumberField.Input
            aria-invalid={invalid || undefined}
            // Base UI's default is an English "Number field", read out in every language.
            aria-roledescription={undefined}
            className={styles.input()}
            onBlur={onBlur}
            placeholder={placeholder}
            ref={inputRef}
          />
          <BaseNumberField.Increment
            aria-label={incrementLabel}
            className={styles.step({ className: styles.increment() })}
          >
            <PlusIcon aria-hidden="true" className="size-4" weight="bold" />
          </BaseNumberField.Increment>
        </BaseNumberField.Group>
      </BaseNumberField.Root>
    </FieldLayout>
  );
}
