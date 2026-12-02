import type { SUPPORTED_LOCALES } from './locale.constants.js';

export type Locale = (typeof SUPPORTED_LOCALES)[number];
