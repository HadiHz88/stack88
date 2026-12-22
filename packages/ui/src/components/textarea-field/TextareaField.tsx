import { Field } from '@base-ui/react/field';

import { cn } from '../../styles/tv.utils.js';
import { FieldLayout } from '../form-field/FieldLayout.js';
import { inputVariants } from '../input/input.styles.js';
import type { TextareaFieldProps } from './textarea-field.types.js';

export function TextareaField({
  label,
  description,
  error,
  className,
  ...textareaProps
}: TextareaFieldProps) {
  return (
    <FieldLayout description={description} error={error} label={label}>
      <Field.Control
        render={
          <textarea
            {...textareaProps}
            aria-invalid={error !== undefined || undefined}
            className={cn(inputVariants(), 'h-auto min-h-24 py-2', className)}
          />
        }
      />
    </FieldLayout>
  );
}
