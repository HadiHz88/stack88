import { EyeIcon, EyeSlashIcon } from '@phosphor-icons/react';
import { useState } from 'react';

import { FormField } from '../form-field/FormField.js';
import { passwordRevealVariants } from './password-field.styles.js';
import type { PasswordFieldProps } from './password-field.types.js';

export function PasswordField({ revealLabel, disabled, ...props }: PasswordFieldProps) {
  const [isRevealed, setRevealed] = useState(false);
  const RevealIcon = isRevealed ? EyeSlashIcon : EyeIcon;

  return (
    <FormField
      {...props}
      action={
        <button
          aria-label={revealLabel}
          aria-pressed={isRevealed}
          className={passwordRevealVariants()}
          disabled={disabled}
          onClick={() => setRevealed((current) => !current)}
          type="button"
        >
          <RevealIcon aria-hidden="true" className="size-4.5" />
        </button>
      }
      disabled={disabled}
      type={isRevealed ? 'text' : 'password'}
    />
  );
}
