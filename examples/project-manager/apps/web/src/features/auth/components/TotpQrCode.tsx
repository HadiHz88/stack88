import { useTranslation } from 'react-i18next';

import { Text } from '@project-manager/ui';

import { qrCodeMatrix } from '$/features/auth/utils/qr-code.utils';
import { totpSecretFromUri } from '$/features/auth/utils/two-factor.utils';

type Props = {
  uri: string;
};

export function TotpQrCode({ uri }: Props) {
  const { t } = useTranslation('auth');
  const { path, size } = qrCodeMatrix(uri);

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
      {/* Scanners need dark modules on light ground in either theme. */}
      <svg
        aria-label={t('account.twoFactor.qrLabel')}
        className="size-44 shrink-0 rounded-md border border-line bg-white text-black"
        role="img"
        shapeRendering="crispEdges"
        viewBox={`0 0 ${size} ${size}`}
      >
        <path d={path} fill="currentColor" />
      </svg>
      <div className="min-w-0 space-y-1.5">
        <Text variant="label">{t('account.twoFactor.manualKey')}</Text>
        <Text className="break-all select-all" dir="ltr" render={<code />} variant="code">
          {totpSecretFromUri(uri)}
        </Text>
      </div>
    </div>
  );
}
