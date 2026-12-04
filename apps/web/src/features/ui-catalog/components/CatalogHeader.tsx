import { Text } from '@monostack-kit/ui';

import { LocaleSwitcher } from '$/shared/components/LocaleSwitcher';
import { ThemeToggle } from '$/shared/components/ThemeToggle';

export function CatalogHeader() {
  return (
    <header className="col-span-full flex flex-wrap items-end justify-between gap-6 border-b border-line pt-section pb-10">
      <div className="max-w-prose space-y-3">
        <Text variant="display">Primitives</Text>
        <Text tone="muted">
          Every component in <Text variant="code">@monostack-kit/ui</Text>, rendered with the tokens
          from <Text variant="code">@monostack-kit/tailwind-config</Text>. Switch the theme to check
          both palettes.
        </Text>
      </div>
      <div className="flex items-center gap-3">
        <ThemeToggle />
        <LocaleSwitcher />
      </div>
    </header>
  );
}
