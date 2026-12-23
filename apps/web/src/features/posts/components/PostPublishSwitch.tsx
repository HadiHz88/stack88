import { useTranslation } from 'react-i18next';

import type { Post } from '@stack88/schemas';
import { SwitchField } from '@stack88/ui';

import { usePostPublishing } from '$/features/posts/hooks/usePostPublishing';

type Props = {
  post: Post;
};

export function PostPublishSwitch({ post }: Props) {
  const { t } = useTranslation('posts');
  const { isPublished, isSaving, setPublished } = usePostPublishing(post);

  return (
    <SwitchField
      checked={isPublished}
      label={t('status.published')}
      onCheckedChange={setPublished}
      readOnly={isSaving}
    />
  );
}
