import { linkVariants, Text } from '@stack88/ui';
import { ArrowRightIcon } from '@stack88/ui/icons';

export function LinkExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Text>
        Read the{' '}
        <a className={linkVariants()} href="#links">
          terms
        </a>{' '}
        before you invite anyone.
      </Text>
      <a className={linkVariants({ size: 'md' })} href="#links">
        See every plan
        <ArrowRightIcon aria-hidden="true" className="size-4 rtl:-scale-x-100" />
      </a>
    </div>
  );
}
