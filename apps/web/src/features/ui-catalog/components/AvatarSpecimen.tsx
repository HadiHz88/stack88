import { Avatar, Card } from '@monostack-kit/ui';

import { SpecimenRow } from '$/features/ui-catalog/components/SpecimenRow';
import { AVATAR_NAMES, AVATAR_SIZES } from '$/features/ui-catalog/model/ui-catalog.constants';

export function AvatarSpecimen() {
  return (
    <Card>
      {AVATAR_SIZES.map((size) => (
        <SpecimenRow key={size} label={size}>
          {AVATAR_NAMES.map((name) => (
            <Avatar key={name} name={name} size={size} />
          ))}
        </SpecimenRow>
      ))}
    </Card>
  );
}
