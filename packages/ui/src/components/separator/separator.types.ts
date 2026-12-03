import type { Separator as BaseSeparator } from '@base-ui/react/separator';
import type { ComponentProps } from 'react';

export type SeparatorProps = Omit<ComponentProps<typeof BaseSeparator>, 'className'> & {
  className?: string;
};
