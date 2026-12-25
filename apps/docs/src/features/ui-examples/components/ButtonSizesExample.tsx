import { Button } from '@stack88/ui';
import { PlusIcon, TrashIcon } from '@stack88/ui/icons';

export function ButtonSizesExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button size="sm">Small</Button>
      <Button>Medium</Button>
      <Button size="lg">Large</Button>
      <Button variant="outline">
        <PlusIcon aria-hidden="true" className="size-4" />
        New project
      </Button>
      <Button aria-label="Delete the project" className="px-3" variant="ghost">
        <TrashIcon aria-hidden="true" className="size-4" />
      </Button>
      <Button disabled>Disabled</Button>
    </div>
  );
}
