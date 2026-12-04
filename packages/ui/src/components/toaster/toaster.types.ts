import type { CSSProperties } from 'react';
import type { ToasterProps as SonnerToasterProps } from 'sonner';

export type ToasterProps = Omit<SonnerToasterProps, 'icons' | 'style' | 'toastOptions'>;

export type ToasterStyle = CSSProperties & Record<`--${string}`, string>;
