import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import type { Post } from '@stack88/schemas';
import { Button, buttonVariants, ConfirmDialog } from '@stack88/ui';
import { PencilSimpleIcon, TrashIcon } from '@stack88/ui/icons';

import { usePostRemoval } from '$/features/posts/hooks/usePostRemoval';

type Props = {
  post: Post;
};

export function PostActions({ post }: Props) {
  const { t } = useTranslation('posts');
  const { t: tCommon } = useTranslation();
  const { isConfirmOpen, setConfirmOpen, isRemoving, confirmRemove } = usePostRemoval(post);

  return (
    <div className="flex gap-2">
      <Link
        className={buttonVariants({ size: 'sm', variant: 'outline' })}
        params={{ slug: post.slug }}
        to="/posts/edit/$slug"
      >
        <PencilSimpleIcon aria-hidden="true" className="size-4" />
        {t('view.edit')}
      </Link>
      <Button onClick={() => setConfirmOpen(true)} size="sm" variant="outline">
        <TrashIcon aria-hidden="true" className="size-4 text-danger" />
        {t('view.remove')}
      </Button>
      <ConfirmDialog
        cancelLabel={tCommon('cancel')}
        confirmLabel={t('remove.confirm')}
        description={t('remove.body')}
        loading={isRemoving}
        onConfirm={confirmRemove}
        onOpenChange={setConfirmOpen}
        open={isConfirmOpen}
        title={t('remove.title', { title: post.title })}
        tone="danger"
      />
    </div>
  );
}
