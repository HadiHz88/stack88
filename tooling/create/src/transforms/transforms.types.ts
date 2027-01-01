import type { AppName } from '../project/project.types.js';

export type JsonObject = Record<string, unknown>;

export type SnippetEdits = Readonly<Record<string, readonly SnippetEdit[]>>;

export type SnippetEdit = readonly [snippet: string | RegExp, replacement: string];

// `clients` is the web and mobile apps both gone, `browser` the API or the web app gone.
export type DroppedGroup = AppName | 'clients' | 'browser';

export type DroppedEdits = Readonly<Partial<Record<DroppedGroup, readonly SnippetEdit[]>>>;

export type TransformReport = {
  readonly removed: readonly string[];
  readonly edited: readonly string[];
  readonly renamed: number;
  readonly docsMentioningDropped: readonly string[];
};
