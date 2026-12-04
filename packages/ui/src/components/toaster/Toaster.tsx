import {
  CheckCircleIcon,
  CircleNotchIcon,
  InfoIcon,
  WarningCircleIcon,
  WarningIcon,
} from '@phosphor-icons/react';
import { Toaster as Sonner } from 'sonner';

import type { ToasterProps, ToasterStyle } from './toaster.types.js';

const TOASTER_STYLE: ToasterStyle = {
  '--normal-bg': 'var(--surface)',
  '--normal-text': 'var(--ink)',
  '--normal-border': 'var(--line)',
  '--border-radius': 'var(--radius-lg)',
  fontFamily: 'var(--font-sans)',
};

const TOAST_ICONS = {
  success: <CheckCircleIcon aria-hidden="true" className="size-4" weight="fill" />,
  info: <InfoIcon aria-hidden="true" className="size-4" weight="fill" />,
  warning: <WarningIcon aria-hidden="true" className="size-4" weight="fill" />,
  error: <WarningCircleIcon aria-hidden="true" className="size-4" weight="fill" />,
  loading: <CircleNotchIcon aria-hidden="true" className="animate-spin size-4" weight="bold" />,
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
