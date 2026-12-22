import type { UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Button, Callout, FormField, Spinner, Text } from '@stack88/ui';
import { ImageIcon, TrashIcon } from '@stack88/ui/icons';

import { PostCoverImage } from '$/features/posts/components/PostCoverImage';
import { usePostCoverField } from '$/features/posts/hooks/usePostCoverField';
import type { PostFormValues } from '$/features/posts/model/posts.types';
import { IMAGE_ACCEPT } from '$/shared/utils/image-file.constants';

type Props = {
  form: UseFormReturn<PostFormValues>;
};

export function PostCoverField({ form }: Props) {
  const { t } = useTranslation('posts');
  const vm = usePostCoverField(form);

  return (
    <fieldset className="flex min-w-0 flex-col gap-3">
      <legend className="mb-1.5 text-sm font-medium text-ink">{t('form.cover.label')}</legend>
      {vm.cover === null && !vm.isUploading ? null : (
        <div className="max-w-md">
          <PostCoverImage alt={t('form.cover.label')} url={vm.cover?.url}>
            {vm.isUploading ? (
              <div className="absolute inset-0 grid place-items-center bg-surface/70 text-ink">
                <Spinner size="lg" />
              </div>
            ) : null}
          </PostCoverImage>
        </div>
      )}
      <input
        accept={IMAGE_ACCEPT}
        aria-label={t('form.cover.label')}
        className="sr-only"
        onChange={vm.onFileChange}
        ref={vm.inputRef}
        tabIndex={-1}
        type="file"
      />
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <Button
          loading={vm.isUploading}
          onClick={vm.openPicker}
          ref={vm.buttonRef}
          size="sm"
          variant="outline"
        >
          {vm.isUploading ? null : <ImageIcon aria-hidden="true" className="size-4" />}
          {vm.uploadLabel}
        </Button>
        {vm.cover === null ? null : (
          <Button disabled={vm.isUploading} onClick={vm.remove} size="sm" variant="ghost">
            <TrashIcon aria-hidden="true" className="size-4" />
            {t('form.cover.remove')}
          </Button>
        )}
        <Text render={<p />} variant="caption">
          {vm.hint}
        </Text>
      </div>
      {vm.errorMessage === null ? null : <Callout variant="danger">{vm.errorMessage}</Callout>}
      {vm.cover === null ? null : (
        <FormField
          {...vm.altProps}
          autoComplete="off"
          description={t('form.cover.altHint')}
          error={vm.altError}
          label={t('form.cover.alt')}
        />
      )}
    </fieldset>
  );
}
