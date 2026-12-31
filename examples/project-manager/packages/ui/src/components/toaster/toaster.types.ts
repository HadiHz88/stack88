import type { CSSProperties } from 'react';
import type { ToasterProps as SonnerToasterProps } from 'sonner';

export type ToasterProps = Omit<
  SonnerToasterProps,
  'closeButton' | 'containerAriaLabel' | 'icons' | 'style' | 'toastOptions'
> & {
  label: string;
  closeLabel: string;
};

export type ToasterStyle = CSSProperties & Record<`--${string}`, string>;
