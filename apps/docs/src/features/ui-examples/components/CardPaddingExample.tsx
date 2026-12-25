import { Card, Text } from '@stack88/ui';

const FILES = ['Contract.pdf', 'Invoice.pdf', 'Photo.png'];

export function CardPaddingExample() {
  return (
    <div className="grid items-start gap-4 sm:grid-cols-2">
      <Card padding="sm">
        <Text tone="muted" variant="small">
          Small padding, for a card among many.
        </Text>
      </Card>
      <Card className="overflow-hidden" padding="none" render={<ul />}>
        {FILES.map((file) => (
          <li className="border-b border-line px-4 py-3 last:border-b-0" key={file}>
            {file}
          </li>
        ))}
      </Card>
    </div>
  );
}
