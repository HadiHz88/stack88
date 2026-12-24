import { Button, LabelledSeparator, Separator } from '@stack88/ui';

export function SeparatorExample() {
  return (
    <div className="flex max-w-xs flex-col gap-5">
      <Button>Sign in with a password</Button>
      <LabelledSeparator>or</LabelledSeparator>
      <Button variant="outline">Email me a code</Button>
      <Separator />
      <div className="flex items-center gap-3 text-muted">
        12 files
        <Separator orientation="vertical" />3 members
      </div>
    </div>
  );
}
