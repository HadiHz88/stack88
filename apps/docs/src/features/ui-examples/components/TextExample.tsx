import { Text } from '@stack88/ui';

export function TextExample() {
  return (
    <div className="flex flex-col gap-3">
      <Text variant="eyebrow">Billing</Text>
      <Text render={<p />} variant="title">
        Your plan
      </Text>
      <Text variant="lede">Ten seats, billed on the first of each month.</Text>
      <Text>
        Add a seat with <Text variant="code">pnpm seats add</Text>, or from the members page.
      </Text>
      <Text tone="muted" variant="small">
        The next invoice is on 1 January.
      </Text>
      <Text variant="caption">Prices do not include tax.</Text>
    </div>
  );
}
