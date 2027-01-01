export type JsonObject = Record<string, unknown>;

export type SnippetEdits = Readonly<Record<string, readonly SnippetEdit[]>>;

export type SnippetEdit = readonly [snippet: string | RegExp, replacement: string];

export type TransformReport = {
  readonly removed: readonly string[];
  readonly edited: readonly string[];
  readonly renamed: number;
  readonly docsMentioningDropped: readonly string[];
};
