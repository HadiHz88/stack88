import { CheckCircle2Icon, CircleAlertIcon, InfoIcon, TriangleAlertIcon } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { tv, type VariantProps } from 'tailwind-variants';

import { cn } from '../utils/cn.utils.js';

const calloutStyles = tv({
  base: 'flex items-start gap-2.5 rounded-md border px-3.5 py-2.5 text-sm text-pretty',
  variants: {
    variant: {
      neutral: 'border-line bg-surface-subtle text-muted',
      info: 'border-info/30 bg-info/10 text-info',
      success: 'border-success/30 bg-success/10 text-success',
      warning: 'border-warning/30 bg-warning/10 text-warning',
      danger: 'border-danger/30 bg-danger/10 text-danger',
    },
  },
  defaultVariants: {
    variant: 'neutral',
  },
});

type CalloutVariant = NonNullable<VariantProps<typeof calloutStyles>['variant']>;

export type CalloutProps = Omit<ComponentProps<'div'>, 'className'> & {
  variant?: CalloutVariant;
  icon?: ReactNode;
  alert?: boolean;
  className?: string;
};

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
      className={cn(calloutStyles({ variant }), className)}
      role={isAlert ? 'alert' : props.role}
    >
      {resolvedIcon}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
