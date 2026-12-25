import type { MEMBERS, UI_EXAMPLES } from './ui-examples.constants';

export type UiExampleMeta = {
  page: string;
  isLead?: boolean;
  title: string;
  file: string;
  description: string;
};

export type UiExampleId = keyof typeof UI_EXAMPLES;

export type UiComponent = {
  folder: string;
  baseUi?: string | undefined;
  library?: { name: string; url: string } | undefined;
  types: string[];
};

export type UiComponentFile = {
  name: string;
  role: string;
  url: string;
};

export type Member = (typeof MEMBERS)[number];
