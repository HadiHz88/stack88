import type { NumberField as BaseNumberField } from '@base-ui/react/number-field';
import type { ComponentProps, Ref } from 'react';

import type { FieldTextProps } from '../form-field/form-field.types.js';

export type NumberFieldProps = FieldTextProps &
  Pick<
    ComponentProps<typeof BaseNumberField.Root>,
    'min' | 'max' | 'step' | 'format' | 'name' | 'disabled' | 'readOnly' | 'required'
  > & {
    value: number | null;
    onValueChange: (value: number | null) => void;
    decrementLabel: string;
    incrementLabel: string;
    locale?: string;
    placeholder?: string;
    onBlur?: () => void;
    inputRef?: Ref<HTMLInputElement>;
  };
