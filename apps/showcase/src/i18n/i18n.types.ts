import type * as catalog from '$paraglide/messages.js';

import type { SHOWCASE_LOCALES } from './i18n.constants';

export type Locale = (typeof SHOWCASE_LOCALES)[number];

type Catalog = typeof catalog;

// Filters out the generated barrel's `m` re-export, which is not a message.
type MessageKey = {
  [K in keyof Catalog]: Catalog[K] extends (...args: never[]) => string ? K : never;
}[keyof Catalog];

type Inputs<K extends MessageKey> = Parameters<Catalog[K]>[0];

type Bound<K extends MessageKey> =
  Record<string, never> extends Inputs<K>
    ? (inputs?: Inputs<K>) => string
    : (inputs: Inputs<K>) => string;

export type Messages = { [K in MessageKey]: Bound<K> };
