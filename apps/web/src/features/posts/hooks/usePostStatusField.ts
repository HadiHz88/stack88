import { useState } from 'react';
import { useController, type UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { POST_SCHEDULED } from '$/features/posts/model/posts.constants';
import { postFormStatusSchema } from '$/features/posts/model/posts.schema';
import type { PostFormValues } from '$/features/posts/model/posts.types';
import { postFieldErrorMessage } from '$/features/posts/utils/post-form.utils';
import { localTimeZone, toDateTimeInput } from '$/features/posts/utils/publish-date.utils';
import { useFieldErrors } from '$/shared/hooks/useFieldErrors';
import { useLocale } from '$/shared/hooks/useLocale';

export function usePostStatusField(form: UseFormReturn<PostFormValues>) {
  const { t } = useTranslation('posts');
  const locale = useLocale();
  const [min] = useState(() => toDateTimeInput(new Date()));
  const fieldError = useFieldErrors(form, (message) => postFieldErrorMessage(t, message, locale));
  const { field: status } = useController({ control: form.control, name: 'status' });
  // Not `register`: react-hook-form would read the disabled input as undefined and lose the date
  // someone picked before trying another status.
  const { field: publishAt } = useController({ control: form.control, name: 'publishAt' });

  return {
    status: status.value,
    onStatusChange: (next: string) => {
      status.onChange(postFormStatusSchema.parse(next));
      form.clearErrors('publishAt');
    },
    publishAtProps: {
      ...publishAt,
      min,
      disabled: status.value !== POST_SCHEDULED,
      description: t('form.publishAtHint', { zone: localTimeZone() }),
      error: fieldError('publishAt'),
    },
  };
}
