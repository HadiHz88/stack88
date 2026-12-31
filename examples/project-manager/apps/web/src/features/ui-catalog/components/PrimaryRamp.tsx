import { Text, typography } from '@project-manager/ui';

import { PRIMARY_RAMP } from '$/features/ui-catalog/model/ui-catalog.constants';

export function PrimaryRamp() {
  return (
    <div className="space-y-3">
      <h3 className={typography({ variant: 'label' })}>Primary ramp</h3>
      <ol className="flex overflow-hidden rounded-lg inset-ring inset-ring-ink/10">
        {PRIMARY_RAMP.map((step) => (
          <li className="min-w-0 flex-1" key={step.step}>
            <div className={`h-16 ${step.swatch}`} />
          </li>
        ))}
      </ol>
      <ol className="flex">
        {PRIMARY_RAMP.map((step) => (
          <li className="min-w-0 flex-1" key={step.step}>
            <Text tone="muted" variant="caption">
              {step.step}
            </Text>
          </li>
        ))}
      </ol>
    </div>
  );
}
