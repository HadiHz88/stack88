import { Card, Text } from '@project-manager/ui';

import { SpecimenRow } from '$/features/ui-catalog/components/SpecimenRow';
import {
  TYPE_SCALE,
  TYPE_SPECIMENS,
} from '$/features/ui-catalog/model/ui-catalog-typography.constants';

export function TypographySpecimen() {
  return (
    <div className="space-y-6">
      <Card>
        {TYPE_SPECIMENS.map((specimen) => (
          <SpecimenRow key={specimen.variant} label={specimen.variant}>
            <Text render={<p />} variant={specimen.variant}>
              {specimen.sample}
            </Text>
          </SpecimenRow>
        ))}
      </Card>
      <ol className="flex flex-wrap items-baseline gap-x-6 gap-y-3">
        {TYPE_SCALE.map((step) => (
          <li className="flex items-baseline gap-2" key={step.step}>
            <span className={`font-display font-semibold ${step.className}`}>Aa</span>
            <Text tone="muted" variant="caption">
              {step.step} · {step.size}px
            </Text>
          </li>
        ))}
      </ol>
    </div>
  );
}
