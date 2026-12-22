import { useTranslation } from 'react-i18next';

import type { Category } from '@stack88/schemas';
import { Button, Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from '@stack88/ui';
import { DotsThreeIcon, PencilSimpleIcon, TrashIcon } from '@stack88/ui/icons';

type Props = {
  category: Category;
  onRename: (category: Category) => void;
  onRemove: (category: Category) => void;
};

export function CategoryActions({ category, onRename, onRemove }: Props) {
  const { t } = useTranslation('posts');

  return (
    <Menu>
      <MenuTrigger
        aria-label={t('categories.actionsFor', { name: category.name })}
        render={<Button className="size-8 px-0" size="sm" variant="ghost" />}
      >
        <DotsThreeIcon aria-hidden="true" className="size-5" weight="bold" />
      </MenuTrigger>
      <MenuContent>
        <MenuItem onClick={() => onRename(category)}>
          <PencilSimpleIcon aria-hidden="true" />
          {t('categories.rename')}
        </MenuItem>
        <MenuSeparator />
        <MenuItem onClick={() => onRemove(category)} tone="danger">
          <TrashIcon aria-hidden="true" />
          {t('categories.remove')}
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
