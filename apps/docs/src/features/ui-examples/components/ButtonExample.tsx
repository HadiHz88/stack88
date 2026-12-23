import { Button } from '@stack88/ui';
import { PlusIcon } from '@stack88/ui/icons';

export function ButtonExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button>
        <PlusIcon aria-hidden="true" className="size-4" />
        Invite member
      </Button>
      <Button variant="secondary">Save draft</Button>
      <Button variant="outline">Export</Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="danger">Delete</Button>
      <Button loading>Saving…</Button>
    </div>
  );
}
