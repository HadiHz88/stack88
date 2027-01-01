import { DirectionProvider } from '@base-ui/react/direction-provider';
import { OTPField } from '@base-ui/react/otp-field';

import { FieldLayout } from '../form-field/FieldLayout.js';
import { otpFieldVariants } from './otp-field.styles.js';
import type { OtpFieldProps } from './otp-field.types.js';
import { hasModifier, normalizeNumericCode } from './otp-field.utils.js';

const styles = otpFieldVariants();

export function OtpField({
  label,
  description,
  error,
  length,
  value,
  onValueChange,
  slotLabel,
  characters = 'numeric',
  onBlur,
  inputRef,
  ...rootProps
}: OtpFieldProps) {
  const isNumeric = characters === 'numeric';

  return (
    <FieldLayout description={description} error={error} label={label}>
      {/* A code reads left to right in every language, and so must its arrow keys. */}
      <DirectionProvider direction="ltr">
        <OTPField.Root
          {...rootProps}
          className={styles.root()}
          dir="ltr"
          inputMode={isNumeric ? 'numeric' : 'text'}
          length={length}
          normalizeValue={isNumeric ? normalizeNumericCode : undefined}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              onBlur?.();
            }
          }}
          onValueChange={(next) => onValueChange(next)}
          // Base UI's numeric filter drops Arabic digits before the normalizer could read them.
          validationType={isNumeric ? 'none' : 'alphanumeric'}
          value={value}
        >
          {Array.from({ length }, (_, index) => (
            <OTPField.Input
              aria-label={index === 0 ? undefined : slotLabel(index + 1, length)}
              className={styles.slot()}
              key={index}
              onKeyDown={(event) => {
                // Base UI would delete the last digit and step back onto the one before it, so the
                // retyped digit lands in the wrong slot. The browser deletes it in place.
                if (
                  event.key === 'Backspace' &&
                  index === value.length - 1 &&
                  !hasModifier(event)
                ) {
                  event.preventBaseUIHandler();
                }
              }}
              ref={index === 0 ? inputRef : undefined}
            />
          ))}
        </OTPField.Root>
      </DirectionProvider>
    </FieldLayout>
  );
}
