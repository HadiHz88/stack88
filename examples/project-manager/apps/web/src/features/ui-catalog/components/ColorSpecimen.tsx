import { Text, typography } from '@project-manager/ui';

import { PrimaryRamp } from '$/features/ui-catalog/components/PrimaryRamp';
import { COLOR_TOKEN_GROUPS } from '$/features/ui-catalog/model/ui-catalog.constants';

export function ColorSpecimen() {
  return (
    <div className="space-y-8">
      <PrimaryRamp />
      {COLOR_TOKEN_GROUPS.map((group) => (
        <div className="space-y-3" key={group.title}>
          <h3 className={typography({ variant: 'label' })}>{group.title}</h3>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {group.tokens.map((token) => (
              <li className="space-y-2" key={token.name}>
                <div className={`h-16 rounded-lg inset-ring inset-ring-ink/10 ${token.swatch}`} />
                <Text tone="muted" variant="caption">
                  {token.name}
                </Text>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
