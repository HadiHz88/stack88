import type { MessageKey } from '~/i18n/i18n.types';

export type TreeFolder = {
  folder: string;
  note?: MessageKey;
  icon?: string;
  entries: readonly { name: string; note: MessageKey; icon?: string }[];
};

// `icon` is a Simple Icons slug; `color` its brand hex, left out for black-and-white marks.
export type BrandLogo = { name: string; icon: string; color?: string };

export type FlowNode = { path: string; note: MessageKey };
