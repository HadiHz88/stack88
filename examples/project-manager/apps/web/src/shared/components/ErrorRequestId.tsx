import { useTranslation } from 'react-i18next';

import { Text } from '@project-manager/ui';

import { errorRequestId } from '$/shared/utils/error.utils';

type ErrorRequestIdProps = {
  error: unknown;
};

export function ErrorRequestId({ error }: ErrorRequestIdProps) {
  const { t } = useTranslation();
  const requestId = errorRequestId(error);

  if (requestId === undefined) {
    return null;
  }

  return (
    <Text variant="caption">
      {t('errors.requestId')}
      <code className="block font-mono break-all select-all" dir="ltr">
        {requestId}
      </code>
    </Text>
  );
}
