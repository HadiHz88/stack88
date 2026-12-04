import { Text } from '@stack88/ui';

export function CatalogHeader() {
  return (
    <header className="col-span-full border-b border-line pt-section pb-10">
      <div className="max-w-prose space-y-3">
        <Text variant="display">Primitives</Text>
        <Text tone="muted">
          Every component in <Text variant="code">@stack88/ui</Text>, rendered with the tokens from{' '}
          <Text variant="code">@stack88/tailwind-config</Text>. Switch the theme to check both
          palettes.
        </Text>
      </div>
    </header>
  );
}
