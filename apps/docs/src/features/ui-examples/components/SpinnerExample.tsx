import { Spinner } from '@stack88/ui';

export function SpinnerExample() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <Spinner size="sm" />
      <Spinner />
      <Spinner className="text-accent" label="Loading the members" size="lg" />
    </div>
  );
}
