import { Field } from '@base-ui/react/field';

import { cn } from '../../styles/tv.utils.js';
import { Input } from '../input/Input.js';
import { FieldLayout } from './FieldLayout.js';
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
  const control = (
    <Field.Control
      {...inputProps}
      aria-invalid={error !== undefined || undefined}
      className={cn(action === undefined ? undefined : 'pe-11', className)}
      render={<Input />}
      type={type}
    />
  );

  return (
    <FieldLayout description={description} error={error} label={label}>
      {action === undefined ? (
        control
      ) : (
        <div className="relative">
          {control}
          <div className="absolute inset-y-0 end-1 flex items-center">{action}</div>
        </div>
      )}
    </FieldLayout>
  );
}
