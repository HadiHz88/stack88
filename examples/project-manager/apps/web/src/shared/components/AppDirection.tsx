import type { ReactNode } from 'react';

import { localeDirection } from '@project-manager/i18n';
import { DirectionProvider } from '@project-manager/ui';

import { useLocale } from '$/shared/hooks/useLocale';

type Props = {
  children: ReactNode;
};

// Base UI reads the direction from context, not the document, for keyboard arrows and placement.
export function AppDirection({ children }: Props) {
  return <DirectionProvider direction={localeDirection(useLocale())}>{children}</DirectionProvider>;
}
