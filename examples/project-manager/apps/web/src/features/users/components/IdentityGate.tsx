import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import type { IdentityRequirement } from '@project-manager/schemas';
import { Callout, Spinner } from '@project-manager/ui';

import { useIdentityRequirement } from '$/features/users/hooks/useIdentityRequirement';
import { apiErrorMessage } from '$/shared/utils/error.utils';

type Props = {
  children: (requirement: IdentityRequirement) => ReactNode;
};

export function IdentityGate({ children }: Props) {
  const { t } = useTranslation();
  const { requirement, error } = useIdentityRequirement();

  if (requirement !== undefined) {
    return children(requirement);
  }

  return error === null ? (
    <div className="grid place-items-center py-6">
      <Spinner label={t('loading')} />
    </div>
  ) : (
    <Callout variant="danger">{apiErrorMessage(error, t('errors.unexpected'))}</Callout>
  );
}
