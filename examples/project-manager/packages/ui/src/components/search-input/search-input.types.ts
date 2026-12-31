import type { InputProps } from '../input/input.types.js';

export type SearchInputProps = Omit<InputProps, 'type'> & {
  'aria-label': string;
};
