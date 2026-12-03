import { CheckCircle2Icon, CircleAlertIcon, InfoIcon, TriangleAlertIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '../../styles/tv.utils.js';
import { calloutVariants } from './callout.styles.js';
import type { CalloutProps, CalloutVariant } from './callout.types.js';

function renderDefaultIcon(variant: CalloutVariant): ReactNode {
  switch (variant) {
    case 'info':
      return <InfoIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />;
    case 'success':
      return <CheckCircle2Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />;
    case 'warning':
      return <TriangleAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />;
    case 'danger':
      return <CircleAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />;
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
