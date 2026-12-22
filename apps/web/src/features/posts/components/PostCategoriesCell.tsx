import type { CategorySummary } from '@stack88/schemas';
import { Badge } from '@stack88/ui';

import { POST_ROW_CATEGORIES } from '$/features/posts/model/posts.constants';

type Props = {
  categories: readonly CategorySummary[];
};

export function PostCategoriesCell({ categories }: Props) {
  const rest = categories.slice(POST_ROW_CATEGORIES);

  return (
    <div className="flex gap-1.5">
      {categories.slice(0, POST_ROW_CATEGORIES).map((category) => (
        <Badge key={category.id}>{category.name}</Badge>
      ))}
      {rest.length === 0 ? null : (
        <Badge dir="ltr" title={rest.map((category) => category.name).join(' · ')}>
          +{rest.length}
        </Badge>
      )}
    </div>
  );
}
