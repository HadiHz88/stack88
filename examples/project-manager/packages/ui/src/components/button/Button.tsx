import { Button as BaseButton } from '@base-ui/react/button';

import { cn } from '../../styles/tv.utils.js';
import { Spinner } from '../spinner/Spinner.js';
import { buttonVariants } from './button.styles.js';
import type { ButtonProps } from './button.types.js';

export function Button({
  variant,
  size,
  loading = false,
  disabled,
  className,
  children,
  nativeButton,
  type,
  ...props
}: ButtonProps) {
  const isDisabled = disabled === true || loading;
  const resolvedType = nativeButton === false ? type : (type ?? 'button');

  return (
    <BaseButton
      {...props}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={isDisabled}
      nativeButton={nativeButton}
      type={resolvedType}
    >
      {loading ? <Spinner size="sm" /> : null}
      {children}
    </BaseButton>
  );
}
