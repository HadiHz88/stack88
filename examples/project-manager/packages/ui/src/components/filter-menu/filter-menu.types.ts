export type FilterMenuOption = {
  value: string;
  label: string;
};

export type FilterMenuProps = {
  label: string;
  allLabel: string;
  value: string;
  options: readonly FilterMenuOption[];
  onValueChange: (value: string) => void;
};

export type FilterTriggerContentProps = {
  label: string;
  activeLabel?: string;
};
