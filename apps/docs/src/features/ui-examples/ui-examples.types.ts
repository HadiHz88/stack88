import type { MEMBERS, UI_EXAMPLES } from './ui-examples.constants';

export type UiExampleId = keyof typeof UI_EXAMPLES;

export type Member = (typeof MEMBERS)[number];
