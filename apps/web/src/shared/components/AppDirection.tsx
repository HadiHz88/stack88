import type { ReactNode } from 'react';

import { localeDirection } from '@monostack-kit/i18n';
import { DirectionProvider } from '@monostack-kit/ui';

import { useLocale } from '$/shared/hooks/useLocale';

type Props = {
  children: ReactNode;
};

// Base UI reads the direction from context, not the document, for keyboard arrows and placement.
export function AppDirection({ children }: Props) {
  return <DirectionProvider direction={localeDirection(useLocale())}>{children}</DirectionProvider>;
}
