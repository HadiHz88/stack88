import { useTranslation } from 'react-i18next';

import { POST_DRAFT, type PostStatus } from '@stack88/schemas';
import { Badge } from '@stack88/ui';

type Props = {
  status: PostStatus;
};

export function PostStatusBadge({ status }: Props) {
  const { t } = useTranslation('posts');

  return status === POST_DRAFT ? <Badge variant="warning">{t('status.draft')}</Badge> : null;
}
