import {
  CheckCircle2Icon,
  CircleAlertIcon,
  InfoIcon,
  LoaderCircleIcon,
  TriangleAlertIcon,
} from 'lucide-react';
import { Toaster as Sonner } from 'sonner';

import type { ToasterProps, ToasterStyle } from './toaster.types.js';

const TOASTER_STYLE: ToasterStyle = {
  '--normal-bg': 'var(--surface)',
  '--normal-text': 'var(--ink)',
  '--normal-border': 'var(--line)',
};

const TOAST_ICONS = {
  success: <CheckCircle2Icon aria-hidden="true" className="size-4" />,
  info: <InfoIcon aria-hidden="true" className="size-4" />,
  warning: <TriangleAlertIcon aria-hidden="true" className="size-4" />,
  error: <CircleAlertIcon aria-hidden="true" className="size-4" />,
  loading: <LoaderCircleIcon aria-hidden="true" className="size-4 animate-spin" />,
};

const TOAST_OPTIONS = {
  classNames: {
    success: '[&_[data-icon]]:text-success',
    info: '[&_[data-icon]]:text-info',
    warning: '[&_[data-icon]]:text-warning',
    error: '[&_[data-icon]]:text-danger',
  },
};

export function Toaster({ theme = 'system', ...props }: ToasterProps) {
  return (
    <Sonner
      {...props}
      icons={TOAST_ICONS}
      style={TOASTER_STYLE}
      theme={theme}
      toastOptions={TOAST_OPTIONS}
    />
  );
}
