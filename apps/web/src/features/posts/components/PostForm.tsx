import { useTranslation } from 'react-i18next';

import type { Post } from '@stack88/schemas';
import { Button, Callout, Card, FormField, TextareaField } from '@stack88/ui';

import { PostCategoriesField } from '$/features/posts/components/PostCategoriesField';
import { PostCoverField } from '$/features/posts/components/PostCoverField';
import { PostStatusField } from '$/features/posts/components/PostStatusField';
import { usePostForm } from '$/features/posts/hooks/usePostForm';
import { POST_BODY_ROWS } from '$/features/posts/model/posts.constants';

type Props = {
  post: Post | null;
};

export function PostForm({ post }: Props) {
  const { t } = useTranslation('posts');
  const { form, onSubmit, fieldErrors, isUploadingCover, isPending, errorMessage } =
    usePostForm(post);

  return (
    <Card padding="none" render={<form noValidate onSubmit={(event) => void onSubmit(event)} />}>
      <div className="flex flex-col gap-5 p-6">
        <FormField
          {...form.register('title')}
          autoComplete="off"
          error={fieldErrors.title}
          label={t('form.title')}
        />
        <TextareaField
          {...form.register('body')}
          error={fieldErrors.body}
          label={t('form.body')}
          rows={POST_BODY_ROWS}
        />
        <PostCoverField form={form} />
        <PostCategoriesField control={form.control} />
        {errorMessage === null ? null : <Callout variant="danger">{errorMessage}</Callout>}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-6 py-3">
        <PostStatusField control={form.control} />
        <Button disabled={isUploadingCover} loading={isPending} type="submit">
          {isPending ? t('form.submitting') : t('form.submit')}
        </Button>
      </div>
    </Card>
  );
}
