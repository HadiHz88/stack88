import type { ComboboxOption } from '../combobox/combobox.types.js';

export type FilterComboboxProps = {
  label: string;
  allLabel: string;
  searchPlaceholder: string;
  emptyMessage: string;
  value: ComboboxOption | null;
  options: readonly ComboboxOption[];
  onValueChange: (value: ComboboxOption | null) => void;
  onSearchChange?: (search: string) => void;
  loading?: boolean;
};
