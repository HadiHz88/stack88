import { Text } from '@project-manager/ui';

export function CatalogHeader() {
  return (
    <header className="col-span-full border-b border-line pt-section pb-10">
      <div className="max-w-prose space-y-3">
        <Text variant="display">Primitives</Text>
        <Text tone="muted">
          Every component in <Text variant="code">@project-manager/ui</Text>, rendered with the
          tokens from <Text variant="code">@project-manager/tailwind-config</Text>. Switch the theme
          to check both palettes.
        </Text>
      </div>
    </header>
  );
}
