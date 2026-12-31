import type { ReactNode } from 'react';

import { AvatarSpecimen } from '$/features/ui-catalog/components/AvatarSpecimen';
import { ButtonSpecimen } from '$/features/ui-catalog/components/ButtonSpecimen';
import { CatalogHeader } from '$/features/ui-catalog/components/CatalogHeader';
import { CatalogNav } from '$/features/ui-catalog/components/CatalogNav';
import { CatalogSection } from '$/features/ui-catalog/components/CatalogSection';
import { ColorSpecimen } from '$/features/ui-catalog/components/ColorSpecimen';
import { ControlSpecimen } from '$/features/ui-catalog/components/ControlSpecimen';
import { DataTableSpecimen } from '$/features/ui-catalog/components/DataTableSpecimen';
import { DialogSpecimen } from '$/features/ui-catalog/components/DialogSpecimen';
import { FeedbackSpecimen } from '$/features/ui-catalog/components/FeedbackSpecimen';
import { FormSpecimen } from '$/features/ui-catalog/components/FormSpecimen';
import { IconSpecimen } from '$/features/ui-catalog/components/IconSpecimen';
import { MenuSpecimen } from '$/features/ui-catalog/components/MenuSpecimen';
import { NavigationSpecimen } from '$/features/ui-catalog/components/NavigationSpecimen';
import { SurfaceSpecimen } from '$/features/ui-catalog/components/SurfaceSpecimen';
import { TableSpecimen } from '$/features/ui-catalog/components/TableSpecimen';
import { ToggleSpecimen } from '$/features/ui-catalog/components/ToggleSpecimen';
import { TypographySpecimen } from '$/features/ui-catalog/components/TypographySpecimen';
import { CATALOG_SECTIONS } from '$/features/ui-catalog/model/ui-catalog-sections.constants';
import type { CatalogSectionId } from '$/features/ui-catalog/model/ui-catalog.types';

const SPECIMENS: Record<CatalogSectionId, ReactNode> = {
  colour: <ColorSpecimen />,
  type: <TypographySpecimen />,
  buttons: <ButtonSpecimen />,
  fields: <FormSpecimen />,
  feedback: <FeedbackSpecimen />,
  icons: <IconSpecimen />,
  navigation: <NavigationSpecimen />,
  menus: <MenuSpecimen />,
  dialogs: <DialogSpecimen />,
  tables: <TableSpecimen />,
  'data-tables': <DataTableSpecimen />,
  avatars: <AvatarSpecimen />,
  controls: <ControlSpecimen />,
  toggles: <ToggleSpecimen />,
  surfaces: <SurfaceSpecimen />,
};

export function UiCatalog() {
  return (
    <div className="mx-auto grid max-w-page gap-x-16 px-gutter lg:grid-cols-[11rem_minmax(0,1fr)]">
      <CatalogHeader />
      <CatalogNav />
      <main className="min-w-0 space-y-section py-10 pb-section">
        {CATALOG_SECTIONS.map((section) => (
          <CatalogSection
            description={section.description}
            id={section.id}
            key={section.id}
            title={section.title}
          >
            {SPECIMENS[section.id]}
          </CatalogSection>
        ))}
      </main>
    </div>
  );
}
