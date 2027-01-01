import { FullScreen } from '$/shared/components/layout/FullScreen';

import { RoutePendingFallback } from './RoutePendingFallback';

export function LoadingScreen() {
  return (
    <FullScreen>
      <RoutePendingFallback />
    </FullScreen>
  );
}
