import { useTranslation } from 'react-i18next';

import { POST_STATUSES, postStatusSchema } from '@stack88/schemas';
import { FilterMenu, SegmentedControl, SegmentedControlItem } from '@stack88/ui';

import { PostCategoryFilter } from '$/features/posts/components/PostCategoryFilter';
import {
  POSTS_SCOPE_MINE,
  POSTS_SCOPE_PUBLISHED,
  POSTS_SCOPES,
} from '$/features/posts/model/posts.constants';
import type { PostsScope, PostsSearch } from '$/features/posts/model/posts.types';

type Props = {
  search: PostsSearch;
  onSearchChange: (patch: PostsSearch) => void;
};

export function PostsFilters({ search, onSearchChange }: Props) {
  const { t } = useTranslation('posts');
  const { t: tCommon } = useTranslation();
  const scope = search.scope ?? POSTS_SCOPE_PUBLISHED;

  return (
    <>
      <SegmentedControl<PostsScope>
        aria-label={t('scope.label')}
        onValueChange={(next) =>
          onSearchChange({
            scope: next === POSTS_SCOPE_MINE ? next : undefined,
            status: undefined,
            page: undefined,
          })
        }
        value={scope}
      >
        {POSTS_SCOPES.map((value) => (
          <SegmentedControlItem key={value} value={value}>
            {t(`scope.${value}`)}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
      <PostCategoryFilter onSearchChange={onSearchChange} search={search} />
      {scope === POSTS_SCOPE_MINE ? (
        <FilterMenu
          allLabel={tCommon('table.filterAll')}
          label={t('status.label')}
          onValueChange={(status) =>
            onSearchChange({ status: postStatusSchema.safeParse(status).data, page: undefined })
          }
          options={POST_STATUSES.map((status) => ({
            value: status,
            label: t(`status.${status}`),
          }))}
          value={search.status ?? ''}
        />
      ) : null}
    </>
  );
}
