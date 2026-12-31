import type { Separator as BaseSeparator } from '@base-ui/react/separator';
import type { ComponentProps, ReactNode } from 'react';

export type SeparatorProps = Omit<ComponentProps<typeof BaseSeparator>, 'className'> & {
  className?: string;
};

export type LabelledSeparatorProps = {
  children: ReactNode;
};
