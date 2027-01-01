import { useTranslation } from 'react-i18next';

import { Button } from '@project-manager/ui';
import { CopyIcon } from '@project-manager/ui/icons';

import { useCopyCodes } from '$/features/auth/hooks/useCopyCodes';

type Props = {
  codes: readonly string[];
};

export function BackupCodesList({ codes }: Props) {
  const { t } = useTranslation('auth');
  const copy = useCopyCodes(codes);

  return (
    <div className="space-y-3">
      <ul
        className="grid grid-cols-2 gap-x-6 gap-y-1.5 rounded-md border border-line bg-surface-subtle p-4 type-mono"
        dir="ltr"
      >
        {codes.map((code) => (
          <li key={code}>{code}</li>
        ))}
      </ul>
      <Button onClick={() => void copy()} size="sm" variant="outline">
        <CopyIcon aria-hidden="true" className="size-4" />
        {t('account.twoFactor.copy')}
      </Button>
    </div>
  );
}
