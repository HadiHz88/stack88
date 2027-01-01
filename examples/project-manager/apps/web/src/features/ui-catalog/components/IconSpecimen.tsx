import { Card, Text } from '@project-manager/ui';
import {
  BellIcon,
  CalendarBlankIcon,
  EnvelopeSimpleIcon,
  GearSixIcon,
  HouseIcon,
  MagnifyingGlassIcon,
  ShieldCheckIcon,
  SignOutIcon,
  UserCircleIcon,
  UsersThreeIcon,
} from '@project-manager/ui/icons';

import { SpecimenRow } from '$/features/ui-catalog/components/SpecimenRow';
import { ICON_WEIGHTS } from '$/features/ui-catalog/model/ui-catalog.constants';

export function IconSpecimen() {
  return (
    <Card>
      <SpecimenRow label="regular · 20px">
        <HouseIcon aria-hidden="true" className="size-5" />
        <GearSixIcon aria-hidden="true" className="size-5" />
        <UsersThreeIcon aria-hidden="true" className="size-5" />
        <UserCircleIcon aria-hidden="true" className="size-5" />
        <BellIcon aria-hidden="true" className="size-5" />
        <EnvelopeSimpleIcon aria-hidden="true" className="size-5" />
        <CalendarBlankIcon aria-hidden="true" className="size-5" />
        <MagnifyingGlassIcon aria-hidden="true" className="size-5" />
        <SignOutIcon aria-hidden="true" className="size-5" />
      </SpecimenRow>
      <SpecimenRow label="weights · 32px">
        {ICON_WEIGHTS.map((weight) => (
          <div className="flex flex-col items-center gap-1.5" key={weight}>
            <ShieldCheckIcon aria-hidden="true" className="size-8 text-accent" weight={weight} />
            <Text tone="muted" variant="caption">
              {weight}
            </Text>
          </div>
        ))}
      </SpecimenRow>
    </Card>
  );
}
