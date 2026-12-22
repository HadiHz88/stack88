import { useController, type Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { POST_STATUSES, type PostStatus } from '@stack88/schemas';
import { SegmentedControl, SegmentedControlItem } from '@stack88/ui';

import type { PostFormValues } from '$/features/posts/model/posts.types';

type Props = {
  control: Control<PostFormValues>;
};

export function PostStatusField({ control }: Props) {
  const { t } = useTranslation('posts');
  const { field } = useController({ control, name: 'status' });

  return (
    <SegmentedControl<PostStatus>
      aria-label={t('status.label')}
      onValueChange={field.onChange}
      value={field.value}
    >
      {POST_STATUSES.map((status) => (
        <SegmentedControlItem key={status} size="md" value={status}>
          {t(`status.${status}`)}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
}
