import type { UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { FormField, RadioCard, RadioGroup } from '@stack88/ui';

import { usePostStatusField } from '$/features/posts/hooks/usePostStatusField';
import { POST_FORM_STATUSES } from '$/features/posts/model/posts.constants';
import type { PostFormValues } from '$/features/posts/model/posts.types';

type Props = {
  form: UseFormReturn<PostFormValues>;
};

export function PostStatusField({ form }: Props) {
  const { t } = useTranslation('posts');
  const { status, onStatusChange, publishAtProps } = usePostStatusField(form);

  return (
    <fieldset className="flex min-w-0 flex-col gap-4">
      <legend className="mb-1.5 text-sm font-medium text-ink">{t('status.label')}</legend>
      <RadioGroup
        aria-label={t('status.label')}
        className="sm:grid-cols-3"
        onValueChange={onStatusChange}
        value={status}
      >
        {POST_FORM_STATUSES.map((value) => (
          <RadioCard
            description={t(`form.status.${value}.hint`)}
            key={value}
            label={t(`form.status.${value}.label`)}
            value={value}
          />
        ))}
      </RadioGroup>
      <div className="max-w-xs">
        <FormField {...publishAtProps} label={t('form.publishAt')} type="datetime-local" />
      </div>
    </fieldset>
  );
}
