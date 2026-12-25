import type { Locale, MessageKey } from '~/i18n/i18n.types';

export type TreeFolder = {
  folder: string;
  note?: MessageKey;
  icon?: string;
  entries: readonly { name: string; note: MessageKey; icon?: string }[];
};

// `icon` is a Simple Icons slug; `color` its brand hex, left out for black-and-white marks.
export type BrandLogo = { name: string; icon: string; color?: string };

// `code` is one line that reads the renamed field, split around it so the field can be marked.
export type SchemaConsumer = {
  path: string;
  note: MessageKey;
  icon: string;
  code: { before: string; after: string };
};

export type CheckStep = { script: string; note: MessageKey };

// `stopsAt` is the script that catches the mistake; a clean change has none.
export type GateScenario = {
  id: string;
  label: MessageKey;
  snippet?: string;
  stopsAt?: string;
  output?: string;
};

export type LocaleSample = {
  locale: Locale;
  nav: { posts: string; categories: string; settings: string };
  action: string;
  posts: readonly {
    title: string;
    author: string;
    date: string;
    status: 'published' | 'scheduled' | 'draft';
  }[];
  status: Record<'published' | 'scheduled' | 'draft', string>;
  signUp: { title: string; password: string; error: string; submit: string };
  plurals: readonly { form: Intl.LDMLPluralRule; text: string }[];
};
