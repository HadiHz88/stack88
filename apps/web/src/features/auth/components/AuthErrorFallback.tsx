import type { ErrorComponentProps } from '@tanstack/react-router';

import { FullScreen } from '$/shared/components/layout/FullScreen';
import { RouteErrorFallback } from '$/shared/components/RouteErrorFallback';

export function AuthErrorFallback(props: ErrorComponentProps) {
  return (
    <FullScreen>
      <RouteErrorFallback {...props} />
    </FullScreen>
  );
}
