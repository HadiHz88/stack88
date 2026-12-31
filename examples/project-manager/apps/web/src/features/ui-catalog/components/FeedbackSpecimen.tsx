import { Badge, Callout, Card, Spinner, Text } from '@project-manager/ui';

import { SpecimenRow } from '$/features/ui-catalog/components/SpecimenRow';
import { ToastSpecimen } from '$/features/ui-catalog/components/ToastSpecimen';
import {
  BADGE_VARIANTS,
  CALLOUT_SPECIMENS,
} from '$/features/ui-catalog/model/ui-catalog.constants';

export function FeedbackSpecimen() {
  return (
    <div className="space-y-6">
      <div className="grid gap-3 lg:grid-cols-2">
        {CALLOUT_SPECIMENS.map((specimen) => (
          <Callout alert={false} key={specimen.variant} variant={specimen.variant}>
            {specimen.body}
          </Callout>
        ))}
      </div>
      <Card>
        <SpecimenRow label="badge">
          {BADGE_VARIANTS.map((variant) => (
            <Badge key={variant} variant={variant}>
              {variant}
            </Badge>
          ))}
        </SpecimenRow>
        <SpecimenRow label="spinner">
          <Spinner size="sm" />
          <Spinner />
          <Spinner className="text-accent" size="lg" />
          <Text tone="muted" variant="caption">
            Inherits the text colour
          </Text>
        </SpecimenRow>
        <SpecimenRow label="toast">
          <ToastSpecimen />
        </SpecimenRow>
      </Card>
    </div>
  );
}
