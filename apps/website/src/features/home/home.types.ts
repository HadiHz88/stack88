import type { MessageKey } from '~/i18n/i18n.types';

export type TreeFolder = {
  folder: string;
  note?: MessageKey;
  entries: readonly { name: string; note: MessageKey }[];
};

export type FlowNode = { path: string; note: MessageKey };
