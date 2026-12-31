import { CheckCircleIcon, InfoIcon, WarningCircleIcon, WarningIcon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';

import { cn } from '../../styles/tv.utils.js';
import { calloutVariants } from './callout.styles.js';
import type { CalloutProps, CalloutVariant } from './callout.types.js';

function renderDefaultIcon(variant: CalloutVariant): ReactNode {
  switch (variant) {
    case 'info':
      return <InfoIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" weight="fill" />;
    case 'success':
      return (
        <CheckCircleIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" weight="fill" />
      );
    case 'warning':
      return <WarningIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" weight="fill" />;
    case 'danger':
      return (
        <WarningCircleIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" weight="fill" />
      );
    case 'neutral':
      return null;
  }
}

export function Callout({
  variant = 'neutral',
  icon,
  alert,
  className,
  children,
  ...props
}: CalloutProps) {
  const isAlert = alert ?? variant === 'danger';
  const resolvedIcon = icon ?? renderDefaultIcon(variant);

  return (
    <div
      {...props}
      className={cn(calloutVariants({ variant }), className)}
      role={isAlert ? 'alert' : props.role}
    >
      {resolvedIcon}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
