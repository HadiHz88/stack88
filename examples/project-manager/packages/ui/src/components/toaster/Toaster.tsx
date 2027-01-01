import {
  CheckCircleIcon,
  CircleNotchIcon,
  InfoIcon,
  WarningCircleIcon,
  WarningIcon,
} from '@phosphor-icons/react';
import { Toaster as Sonner } from 'sonner';

import { toasterVariants } from './toaster.styles.js';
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

const styles = toasterVariants();

const TOAST_CLASS_NAMES = {
  description: styles.description(),
  actionButton: styles.actionButton(),
  cancelButton: styles.cancelButton(),
  closeButton: styles.closeButton(),
  success: styles.success(),
  info: styles.info(),
  warning: styles.warning(),
  error: styles.error(),
};

export function Toaster({ label, closeLabel, theme = 'system', ...props }: ToasterProps) {
  return (
    <Sonner
      {...props}
      closeButton
      containerAriaLabel={label}
      icons={TOAST_ICONS}
      style={TOASTER_STYLE}
      theme={theme}
      toastOptions={{ classNames: TOAST_CLASS_NAMES, closeButtonAriaLabel: closeLabel }}
    />
  );
}
