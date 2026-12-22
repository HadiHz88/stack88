import { useTranslation } from 'react-i18next';

import { DataTable } from '@stack88/table';
import { Callout, Card } from '@stack88/ui';

import { PostsFilters } from '$/features/posts/components/PostsFilters';
import { usePosts } from '$/features/posts/hooks/usePosts';
import type { PostsSearch } from '$/features/posts/model/posts.types';
import { LoadingCard } from '$/shared/components/LoadingCard';

type Props = {
  search: PostsSearch;
  onSearchChange: (patch: PostsSearch) => void;
};

export function PostsCard({ search, onSearchChange }: Props) {
  const { t } = useTranslation('posts');
  const vm = usePosts(search, onSearchChange);

  if (vm.isPending) {
    return <LoadingCard />;
  }

  if (vm.isError) {
    return (
      <Card>
        <Callout variant="danger">{t('loadError')}</Callout>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden" padding="none">
      <DataTable
        empty={t(vm.isFiltered ? 'empty' : 'none')}
        filters={<PostsFilters onSearchChange={onSearchChange} search={search} />}
        isFetching={vm.isShowingPreviousPage}
        searchLabel={t('searchPlaceholder')}
        table={vm.table}
      />
    </Card>
  );
}
