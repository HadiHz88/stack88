import type { ReactNode } from 'react';

import { localeDirection } from '@stack88/i18n';
import { DirectionProvider } from '@stack88/ui';

import { useLocale } from '$/shared/hooks/useLocale';

type Props = {
  children: ReactNode;
};

// Base UI reads the direction from context, not the document, for keyboard arrows and placement.
export function AppDirection({ children }: Props) {
  return <DirectionProvider direction={localeDirection(useLocale())}>{children}</DirectionProvider>;
}
