import { useTranslation } from 'react-i18next';

import { Button, Text } from '@project-manager/ui';
import { FingerprintIcon } from '@project-manager/ui/icons';

import type { UserPasskey } from '$/features/auth/model/auth.types';
import { useLocale } from '$/shared/hooks/useLocale';
import { formatLongDate } from '$/shared/utils/date.utils';

type Props = {
  passkey: UserPasskey;
  onDelete: (passkey: UserPasskey) => void;
};

export function PasskeyRow({ passkey, onDelete }: Props) {
  const { t } = useTranslation('auth');
  const locale = useLocale();

  return (
    <li className="flex items-center gap-4 px-6 py-4">
      <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-line bg-surface-subtle text-muted">
        <FingerprintIcon aria-hidden="true" className="size-5" />
      </span>
      <div className="min-w-0 flex-1 space-y-0.5">
        <Text className="truncate" variant="label">
          {passkey.name ?? t('account.passkeys.unnamed')}
        </Text>
        <Text variant="caption">
          {t('account.passkeys.createdOn', { date: formatLongDate(passkey.createdAt, locale) })}
        </Text>
      </div>
      <Button onClick={() => onDelete(passkey)} size="sm" variant="ghost">
        {t('account.passkeys.delete')}
      </Button>
    </li>
  );
}
