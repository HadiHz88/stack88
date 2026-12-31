import { Button, Card } from '@project-manager/ui';
import { PlusIcon } from '@project-manager/ui/icons';

import { SpecimenRow } from '$/features/ui-catalog/components/SpecimenRow';
import { BUTTON_SIZES, BUTTON_VARIANTS } from '$/features/ui-catalog/model/ui-catalog.constants';

export function ButtonSpecimen() {
  return (
    <Card>
      {BUTTON_VARIANTS.map((variant) => (
        <SpecimenRow key={variant} label={variant}>
          {BUTTON_SIZES.map((size) => (
            <Button key={size} size={size} variant={variant}>
              {variant === 'danger' ? 'Delete account' : 'Save changes'}
            </Button>
          ))}
        </SpecimenRow>
      ))}
      <SpecimenRow label="with icon">
        <Button>
          <PlusIcon aria-hidden="true" className="size-4" />
          Invite member
        </Button>
        <Button variant="outline">
          <PlusIcon aria-hidden="true" className="size-4" />
          Add email
        </Button>
      </SpecimenRow>
      <SpecimenRow label="states">
        <Button loading>Saving…</Button>
        <Button disabled>Save changes</Button>
        <Button disabled variant="outline">
          Save changes
        </Button>
      </SpecimenRow>
    </Card>
  );
}
